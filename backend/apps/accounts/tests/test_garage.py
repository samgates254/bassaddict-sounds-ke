from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from apps.accounts.models import GarageVehicle
from apps.catalog.models import Category, Product


class GaragePrivacyTests(APITestCase):
    def setUp(self):
        self.a = get_user_model().objects.create_user(email="a@example.com", password="StrongPass123!")
        self.b = get_user_model().objects.create_user(email="b@example.com", password="StrongPass123!")
        self.other = GarageVehicle.objects.create(customer=self.b, make="Toyota", model="Other", year=2020, primary=True)
        self.client.force_authenticate(self.a)

    def test_garage_is_private_and_primary_switches(self):
        self.assertEqual(self.client.get("/api/v1/me/garage/").json(), [])
        self.assertEqual(self.client.patch(f"/api/v1/me/garage/{self.other.pk}/", {"primary": True}).status_code, 404)
        payload = {"make": "Toyota", "model": "Axio", "year": 2016, "primary": True}
        self.assertEqual(self.client.post("/api/v1/me/garage/", payload).status_code, 201)
        payload["model"] = "Vitz"
        self.assertEqual(self.client.post("/api/v1/me/garage/", payload).status_code, 201)
        self.assertEqual(GarageVehicle.objects.filter(customer=self.a, primary=True).count(), 1)
        self.assertEqual(self.client.post("/api/v1/me/garage/", {**payload, "year": 1000}).status_code, 400)

    def test_favorites_are_private(self):
        category = Category.objects.create(name="Speakers", slug="speakers")
        product = Product.objects.create(name="Speaker", slug="speaker", category=category, price_type="CONTACT")
        response = self.client.post("/api/v1/me/favorites/", {"product": product.slug})
        self.assertEqual(response.status_code, 201, response.data)
        self.client.force_authenticate(self.b)
        self.assertEqual(self.client.get("/api/v1/me/favorites/").json(), [])
        self.assertEqual(self.client.delete(f"/api/v1/me/favorites/{response.json()['id']}/").status_code, 404)

    def test_reset_requires_valid_token_and_invalidates_after_use(self):
        from django.contrib.auth.tokens import default_token_generator
        from django.utils.http import urlsafe_base64_encode
        from django.utils.encoding import force_bytes
        from django.test import override_settings
        uid = urlsafe_base64_encode(force_bytes(self.a.pk))
        token = default_token_generator.make_token(self.a)
        self.client.force_authenticate(None)
        with override_settings(EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend"):
            response = self.client.post("/api/v1/auth/password-reset/", {"email": self.a.email})
            self.assertEqual(response.status_code, 200)
            self.assertEqual(self.client.post("/api/v1/auth/password-reset/", {"email": "missing@example.com"}).json(), response.json())
        payload = {"uid": uid, "token": token, "password": "AnotherStrongPass456!"}
        self.assertEqual(self.client.post("/api/v1/auth/password-reset/confirm/", payload).status_code, 200)
        self.assertEqual(self.client.post("/api/v1/auth/password-reset/confirm/", payload).status_code, 400)

    def test_installation_cannot_reference_another_customers_vehicle(self):
        payload = {"enquiry_type": "INSTALLATION", "message": "Request", "quantity": 1,
                   "garage_vehicle": self.other.pk}
        self.assertEqual(self.client.post("/api/v1/enquiries/", payload).status_code, 400)
        vehicle = GarageVehicle.objects.create(customer=self.a, make="Toyota", model="Axio", year=2016)
        response = self.client.post("/api/v1/enquiries/", {**payload, "garage_vehicle": vehicle.pk})
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(self.client.get("/api/v1/me/enquiries/").data[0]["garage_vehicle"], vehicle.pk)
