from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.test import TestCase
from rest_framework.test import APIClient

from apps.services.models import FitmentRecord, InstallationProject, WarrantyRecord


class WorkshopRecordsTests(TestCase):
    def test_unpublished_records_are_private(self):
        FitmentRecord.objects.create(make="Test", model="One", year=2020)
        InstallationProject.objects.create(title="Draft")
        client = APIClient()
        self.assertEqual(client.get("/api/v1/fitments/").json(), [])
        self.assertEqual(client.get("/api/v1/installations/").json(), [])

    def test_warranty_is_private_and_dates_validated(self):
        user = get_user_model().objects.create_user(email="one@example.com", password="testpass123")
        other = get_user_model().objects.create_user(email="two@example.com", password="testpass123")
        from apps.catalog.models import Category, Product, PriceType
        category = Category.objects.create(name="Speakers", slug="speakers")
        product = Product.objects.create(name="Unit", slug="unit", category=category, price_type=PriceType.CONTACT)
        record = WarrantyRecord(customer=user, product=product, reference="REF", installation_date="2025-02-01", expiry_date="2025-01-01")
        with self.assertRaises(ValidationError):
            record.full_clean()
        record.expiry_date = "2027-01-01"
        record.save()
        client = APIClient()
        self.assertEqual(client.get("/api/v1/me/warranties/").status_code, 401)
        client.force_authenticate(other)
        self.assertEqual(client.get("/api/v1/me/warranties/").json(), [])
        client.force_authenticate(user)
        self.assertEqual(len(client.get("/api/v1/me/warranties/").json()), 1)

    def test_only_verified_published_fitments_are_returned(self):
        FitmentRecord.objects.create(make="Example", model="Verified", year=2020, verified=True, published=True)
        FitmentRecord.objects.create(make="Example", model="Draft", year=2020, verified=True)
        client = APIClient()
        response = client.get("/api/v1/fitments/", {"make": "example", "year": "2020"})
        self.assertEqual([row["model"] for row in response.json()], ["Verified"])
        self.assertEqual(client.get("/api/v1/fitments/", {"year": "invalid"}).json(), [])

    def test_gallery_requires_publication_permission(self):
        InstallationProject.objects.create(title="Private", published=True)
        InstallationProject.objects.create(title="Approved", published=True, image_permission_confirmed=True)
        response = APIClient().get("/api/v1/installations/")
        self.assertEqual([row["title"] for row in response.json()], ["Approved"])

    def test_gallery_video_sources_are_normalized_for_playback(self):
        for title, url in (("YouTube", "https://youtu.be/abcdefghijk"),
                           ("File", "https://example.com/install.mp4"),
                           ("Unsupported", "https://example.com/page")):
            InstallationProject.objects.create(title=title, published=True, image_permission_confirmed=True, video_url=url)
        rows = {row["title"]: row for row in APIClient().get("/api/v1/installations/").json()}
        self.assertEqual(rows["YouTube"]["video_source"]["url"], "https://www.youtube-nocookie.com/embed/abcdefghijk")
        self.assertEqual(rows["File"]["video_source"]["kind"], "file")
        self.assertIsNone(rows["Unsupported"]["video_source"])

    def test_before_after_requires_confirmed_distinct_authorized_pair(self):
        project = InstallationProject(title="Pair", category="SYSTEM", published=True,
            image_permission_confirmed=True, image_url="https://example.com/after.jpg",
            before_image_url="https://example.com/before.jpg")
        with self.assertRaises(ValidationError):
            project.full_clean()
        project.save()
        response = APIClient().get("/api/v1/installations/")
        self.assertEqual(response.json()[0]["before_image_url"], "")
        project.before_image_pair_confirmed = True
        project.full_clean()
        project.save()
        self.assertEqual(APIClient().get("/api/v1/installations/").json()[0]["before_image_url"],
                         "https://example.com/before.jpg")
        project.before_image_url = project.image_url
        with self.assertRaises(ValidationError):
            project.full_clean()
        project.save()
        self.assertEqual(APIClient().get("/api/v1/installations/").json()[0]["before_image_url"], "")

    def test_admin_reconfirms_replaced_pair(self):
        from apps.services.admin import InstallationProjectForm
        project = InstallationProject.objects.create(title="Pair", category="SYSTEM", published=True,
            image_permission_confirmed=True, before_image_pair_confirmed=True,
            image_url="https://example.com/after.jpg", before_image_url="https://example.com/before.jpg")
        data = {"title": "Pair", "category": "SYSTEM", "image_url": "https://example.com/new.jpg",
                "before_image_url": project.before_image_url, "image_permission_confirmed": True,
                "before_image_pair_confirmed": True, "published": True, "sort_order": 0}
        form = InstallationProjectForm(data=data, instance=project)
        self.assertFalse(form.is_valid())
        self.assertIn("confirm_changed_pair", form.errors)
        form = InstallationProjectForm(data={**data, "confirm_changed_pair": True}, instance=project)
        self.assertTrue(form.is_valid(), form.errors)

    def test_warranty_document_and_vehicle_history_are_owner_scoped(self):
        from apps.accounts.models import GarageVehicle
        from apps.catalog.models import Category, Product, PriceType
        from apps.services.models import ServiceRecord

        owner = get_user_model().objects.create_user(email="owner@example.com", password="StrongPass123!")
        other = get_user_model().objects.create_user(email="other@example.com", password="StrongPass123!")
        vehicle = GarageVehicle.objects.create(customer=owner, make="Test", model="Vehicle", year=2020)
        category = Category.objects.create(name="Audio", slug="audio")
        product = Product.objects.create(name="Test unit", slug="test-unit", category=category, price_type=PriceType.CONTACT)
        warranty = WarrantyRecord.objects.create(customer=owner, vehicle=vehicle, product=product,
            reference="TEST-DOC", installation_date="2025-01-01", expiry_date="2027-01-01")
        ServiceRecord.objects.create(customer=owner, vehicle=vehicle, performed_on="2025-06-01", services="Inspection")
        ServiceRecord.objects.create(customer=owner, vehicle=vehicle, performed_on="2024-06-01", services="Earlier service")
        ServiceRecord.objects.create(customer=other, performed_on="2025-06-01", services="Private service")
        client = APIClient()
        url = f"/api/v1/me/warranties/{warranty.pk}/"
        self.assertEqual(client.get(url).status_code, 401)
        client.force_authenticate(other)
        self.assertEqual(client.get(url).status_code, 404)
        client.force_authenticate(owner)
        response = client.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["reference"], "TEST-DOC")
        self.assertEqual([s["services"] for s in response.json()["vehicle_services"]], ["Inspection"])
