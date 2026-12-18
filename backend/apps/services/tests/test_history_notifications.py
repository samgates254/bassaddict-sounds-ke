from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from apps.enquiries.models import Enquiry
from apps.services.models import CustomerNotification, ServiceRecord


class HistoryPrivacyTests(APITestCase):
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
