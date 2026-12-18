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

    def test_vehicle_photos_are_normalized_and_owner_scoped(self):
        from io import BytesIO
        from PIL import Image
        from django.core.files.uploadedfile import SimpleUploadedFile
        vehicle = GarageVehicle.objects.create(customer=self.a, make="Toyota", model="Axio", year=2018, photo_url="https://example.com/old.jpg")
        image = Image.new("RGB", (32, 24), "red")
        exif = image.getexif()
        exif[270] = "Private location"
        buffer = BytesIO()
        image.save(buffer, format="JPEG", exif=exif)
        url = f"/api/v1/me/garage/{vehicle.pk}/photo/"
        upload = SimpleUploadedFile("vehicle.jpg", buffer.getvalue(), content_type="image/jpeg")
        self.assertEqual(self.client.post(url, {"photo": upload}, format="multipart").status_code, 200)
        response = self.client.get(url)
        self.assertEqual(response["Cache-Control"], "private, no-store")
        normalized = Image.open(BytesIO(response.content))
        self.assertEqual(normalized.format, "JPEG")
        self.assertFalse(normalized.getexif())
        listing = self.client.get("/api/v1/me/garage/").data[0]
        self.assertTrue(listing["photo_present"])
        self.assertEqual(listing["photo_url"], "")
        self.assertNotIn("photo_data", listing)
        self.client.force_authenticate(self.b)
        self.assertEqual(self.client.get(url).status_code, 404)
        self.assertEqual(self.client.delete(url).status_code, 404)
        self.client.force_authenticate(self.a)
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertEqual(self.client.get(url).status_code, 404)

    def test_vehicle_photo_rejects_invalid_and_large_files(self):
        from django.core.files.uploadedfile import SimpleUploadedFile
        vehicle = GarageVehicle.objects.create(customer=self.a, make="Toyota", model="Axio", year=2018)
        url = f"/api/v1/me/garage/{vehicle.pk}/photo/"
        for content in (b"not an image", b"x" * (5 * 1024 * 1024 + 1)):
            upload = SimpleUploadedFile("vehicle.jpg", content, content_type="image/jpeg")
            self.assertEqual(self.client.post(url, {"photo": upload}, format="multipart").status_code, 400)
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get(url).status_code, 401)
