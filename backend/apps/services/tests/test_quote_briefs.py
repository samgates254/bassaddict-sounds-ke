from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from apps.catalog.models import Category, Product, PriceType


class QuoteBriefTests(APITestCase):
    def setUp(self):
        users = get_user_model().objects
        self.owner = users.create_user(email="owner@example.com", password="StrongPass123!")
        self.other = users.create_user(email="other@example.com", password="StrongPass123!")
        category = Category.objects.create(name="Audio", slug="audio")
        Product.objects.create(name="Subwoofer", slug="sub", category=category, price_type=PriceType.ON_REQUEST)
        self.url = "/api/v1/me/quote-briefs/"
        self.draft = {"name": "Daily plan", "items": [{"slug": "sub", "quantity": 2}],
                      "context": {"vehicle": "Toyota Axio", "goal": "Deep Bass", "budget": "", "installation": ""},
                      "notes": "Keep existing head unit"}

    def test_private_create_restore_rename_and_delete(self):
        self.assertIn(self.client.get(self.url).status_code, (401, 403))
        self.client.force_authenticate(self.owner)
        created = self.client.post(self.url, self.draft, format="json")
        self.assertEqual(created.status_code, 201, created.data)
        detail = f"{self.url}{created.data['id']}/"
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get(self.url).json(), [])
        for method in (self.client.get, self.client.delete):
            self.assertEqual(method(detail).status_code, 404)
        self.assertEqual(self.client.patch(detail, {"name": "Stolen"}, format="json").status_code, 404)
        self.client.force_authenticate(self.owner)
        self.assertEqual(self.client.get(detail).json()["items"], self.draft["items"])
        self.assertEqual(self.client.patch(detail, {"name": "Renamed"}, format="json").status_code, 200)
        self.assertEqual(self.client.delete(detail).status_code, 204)
        self.assertEqual(self.client.get(self.url).json(), [])

    def test_invalid_and_duplicate_equipment_is_rejected(self):
        self.client.force_authenticate(self.owner)
        for items in ([{"slug": "missing", "quantity": 1}],
                      [{"slug": "sub", "quantity": 0}],
                      [{"slug": "sub", "quantity": 1}, {"slug": "sub", "quantity": 1}]):
            response = self.client.post(self.url, {**self.draft, "items": items}, format="json")
            self.assertEqual(response.status_code, 400, response.data)
        response = self.client.post(self.url, {"name": "Empty", "items": [], "context": {}, "notes": ""}, format="json")
        self.assertEqual(response.status_code, 400)
