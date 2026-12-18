from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from apps.enquiries.models import Enquiry
from apps.services.models import CustomerNotification, ServiceRecord


class HistoryPrivacyTests(APITestCase):
    def test_unread_count_is_private_and_tracks_read_state(self):
        users = get_user_model().objects
        a = users.create_user(email="a@example.com", password="StrongPass123!")
        b = users.create_user(email="b@example.com", password="StrongPass123!")
        notification = CustomerNotification.objects.create(customer=a, message="Update", destination="/account/history")
        CustomerNotification.objects.create(customer=b, message="Other update", destination="/account/history")
        url = "/api/v1/me/notifications/count/"
        self.assertIn(self.client.get(url).status_code, (401, 403))
        self.client.force_authenticate(a)
        self.assertEqual(self.client.get(url).json(), {"unread": 1})
        self.client.patch(f"/api/v1/me/notifications/{notification.pk}/", {"read": True}, format="json")
        self.assertEqual(self.client.get(url).json(), {"unread": 0})
        self.client.force_authenticate(b)
        self.assertEqual(self.client.get(url).json(), {"unread": 1})

    def test_notifications_follow_real_changes_and_are_private(self):
        users = get_user_model().objects
        a = users.create_user(email="a@example.com", password="StrongPass123!")
        b = users.create_user(email="b@example.com", password="StrongPass123!")
        enquiry = Enquiry.objects.create(customer=a, enquiry_type="INSTALLATION", message="Request")
        self.assertEqual(CustomerNotification.objects.count(), 0)
        enquiry.status = "QUOTED"
        enquiry.save()
        notification = CustomerNotification.objects.get(customer=a)
        ServiceRecord.objects.create(customer=a, performed_on="2025-01-01", services="Inspection")
        self.client.force_authenticate(b)
        self.assertEqual(self.client.get("/api/v1/me/notifications/").json(), [])
        self.assertEqual(self.client.get("/api/v1/me/service-records/").json(), [])
        self.assertEqual(self.client.patch(f"/api/v1/me/notifications/{notification.pk}/", {}).status_code, 404)
        self.client.force_authenticate(a)
        self.assertEqual(self.client.patch(f"/api/v1/me/notifications/{notification.pk}/", {}).status_code, 200)
        notification.refresh_from_db()
        self.assertTrue(notification.read)

    def test_notifications_reflect_saved_workshop_changes(self):
        from apps.catalog.models import Category, Product, PriceType
        from apps.services.models import WarrantyRecord

        user = get_user_model().objects.create_user(email="customer@example.com", password="StrongPass123!")
        enquiry = Enquiry.objects.create(customer=user, enquiry_type="INSTALLATION", message="Request")
        enquiry.status = "CONFIRMED"
        enquiry.save(update_fields=["message"])
        self.assertEqual(CustomerNotification.objects.count(), 0)
        enquiry.save(update_fields=["status"])
        notification = CustomerNotification.objects.get()
        self.assertIn("Confirmed by workshop", notification.message)
        self.assertEqual(notification.destination, "/account/installations")
        enquiry.save()
        self.assertEqual(CustomerNotification.objects.count(), 1)
        enquiry.delivery_fee = 100
        enquiry.save(update_fields=["delivery_fee"])
        self.assertEqual(CustomerNotification.objects.count(), 2)

        category = Category.objects.create(name="Audio", slug="audio")
        product = Product.objects.create(name="Test unit", slug="unit", category=category, price_type=PriceType.CONTACT)
        warranty = WarrantyRecord.objects.create(customer=user, product=product, reference="TEST",
            installation_date="2025-01-01", expiry_date="2027-01-01")
        warranty.status = "CLAIM"
        warranty.save(update_fields=["status"])
        warranty.save(update_fields=["status"])
        self.assertEqual(CustomerNotification.objects.filter(destination=f"/account/warranties/{warranty.pk}").count(), 2)
        ServiceRecord.objects.create(customer=user, performed_on="2025-05-01", services="Inspection")
        self.assertEqual(CustomerNotification.objects.filter(destination="/account/history").count(), 1)

    def test_notification_read_state_can_be_changed_only_by_owner(self):
        a = get_user_model().objects.create_user(email="a@example.com", password="StrongPass123!")
        b = get_user_model().objects.create_user(email="b@example.com", password="StrongPass123!")
        notification = CustomerNotification.objects.create(customer=a, message="Workshop update", destination="/account/history")
        url = f"/api/v1/me/notifications/{notification.pk}/"
        self.client.force_authenticate(b)
        self.assertEqual(self.client.patch(url, {"read": True}, format="json").status_code, 404)
        self.client.force_authenticate(a)
        self.assertEqual(self.client.patch(url, {"read": True}, format="json").json()["read"], True)
        self.assertEqual(self.client.patch(url, {"read": False}, format="json").json()["read"], False)
        self.assertEqual(self.client.patch(url, {"read": "invalid"}, format="json").status_code, 400)
        self.assertEqual(self.client.patch(url, [], format="json").status_code, 400)
