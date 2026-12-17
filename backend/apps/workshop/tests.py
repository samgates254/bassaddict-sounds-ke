from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from apps.catalog.models import Category, Product
from .models import VehicleFitment, WarrantyRecord


class WorkshopApiTests(TestCase):
    def setUp(self):
        User = get_user_model()
        self.alice = User.objects.create_user("alice@example.com", "safe-test-password")
        self.bob = User.objects.create_user("bob@example.com", "safe-test-password")
        category = Category.objects.create(name="Speakers", slug="speakers")
        self.product = Product.objects.create(name="Speaker", slug="speaker", category=category, price_type="ON_REQUEST")
        self.client = APIClient()

    def test_warranties_are_private(self):
        WarrantyRecord.objects.create(customer=self.alice, product=self.product, reference="A1", installed_on="2026-01-01", expires_on="2027-01-01")
        WarrantyRecord.objects.create(customer=self.bob, product=self.product, reference="B1", installed_on="2026-01-01", expires_on="2027-01-01")
        self.assertIn(self.client.get("/api/v1/me/warranties/").status_code, (401, 403))
        self.client.force_authenticate(self.alice)
        response = self.client.get("/api/v1/me/warranties/?customer=" + str(self.bob.pk))
        self.assertEqual([row["reference"] for row in response.data], ["A1"])
        self.assertNotIn("serial_number", response.data[0])

    def test_only_verified_matching_fitments_are_public(self):
        VehicleFitment.objects.create(product=self.product, make="Toyota", model="Axio", year=2016, notes="Verify mounting", verified=True)
        VehicleFitment.objects.create(product=self.product, make="Toyota", model="Axio", year=2017, notes="Pending", verified=False)
        self.assertEqual(len(self.client.get("/api/v1/fitments/").data), 0)
        self.assertEqual(len(self.client.get("/api/v1/fitments/?make=toyota&model=axio&year=2016").data), 1)
        self.assertEqual(len(self.client.get("/api/v1/fitments/?make=toyota&model=axio&year=2017").data), 0)
