from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from apps.catalog.models import Category, Product, PriceType


class SavedComparisonTests(TestCase):
    def setUp(self):
        users = get_user_model()
        self.owner = users.objects.create_user(email="owner@example.com", password="testpass123")
        self.other = users.objects.create_user(email="other@example.com", password="testpass123")
        category = Category.objects.create(name="Speakers", slug="speakers")
        self.products = [
            Product.objects.create(name=f"Speaker {i}", slug=f"speaker-{i}", category=category,
                                   price_type=PriceType.ON_REQUEST)
            for i in range(4)
        ]
        self.client = APIClient()
        self.url = "/api/v1/me/comparisons/"

    def test_private_comparison_lifecycle_and_live_catalog(self):
        draft = {"name": "Front speakers", "slugs": ["speaker-1", "speaker-0"]}
        self.assertEqual(self.client.get(self.url).status_code, 401)
        self.assertEqual(self.client.post(self.url, draft, format="json").status_code, 401)
        self.client.force_authenticate(self.owner)
        response = self.client.post(self.url, draft, format="json")
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual([p["slug"] for p in response.data["products"]], draft["slugs"])
        detail = f"{self.url}{response.data['id']}/"
        self.products[1].name = "Updated speaker"
        self.products[1].save()
        self.products[0].active = False
        self.products[0].save()
        restored = self.client.get(detail).data
        self.assertEqual(restored["products"][0]["name"], "Updated speaker")
        self.assertEqual(len(restored["products"]), 1)
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get(self.url).data, [])
        self.assertEqual(self.client.get(detail).status_code, 404)
        self.assertEqual(self.client.delete(detail).status_code, 404)
        self.client.force_authenticate(self.owner)
        self.assertEqual(self.client.delete(detail).status_code, 204)

    def test_rejects_invalid_catalog_selections(self):
        self.client.force_authenticate(self.owner)
        for slugs in ([], ["missing"], ["speaker-0", "speaker-0"],
                      [p.slug for p in self.products], ["invalid slug"]):
            with self.subTest(slugs=slugs):
                self.assertEqual(self.client.post(self.url, {"name": "Test", "slugs": slugs}, format="json").status_code, 400)
