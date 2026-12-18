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
