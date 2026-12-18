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
