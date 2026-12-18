from decimal import Decimal

from django.core.cache import cache
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.accounts.models import User
from apps.catalog.models import Category, CustomerPrice, PriceType, Product, ProductImage, ProductVideo


class CatalogApiTests(APITestCase):
    def test_only_authorized_supported_product_videos_are_public(self):
        for title, url, published, permission in (
            ("Workshop demo", "https://youtu.be/abcdefghijk", True, True),
            ("File demo", "https://example.com/demo.mp4", True, True),
            ("Draft", "https://example.com/draft.webm", False, True),
            ("Unapproved", "https://example.com/private.mp4", True, False),
            ("Invalid", "https://evil.example/watch", True, True),
        ):
            ProductVideo.objects.create(product=self.product, title=title, video_url=url,
                                        published=published, permission_confirmed=permission)
        response = self.client.get(reverse("product-detail", args=[self.product.slug]))
        self.assertEqual(response.status_code, 200)
        self.assertEqual([v["title"] for v in response.data["videos"]], ["Workshop demo", "File demo"])
        self.assertEqual(response.data["videos"][0]["source"], {
            "kind": "youtube", "url": "https://www.youtube-nocookie.com/embed/abcdefghijk"
        })

    def setUp(self):
        super().setUp()
        cache.clear()
        self.category = Category.objects.create(name="Amplifiers", slug="amplifiers")
        Category.objects.create(name="Hidden", slug="hidden", active=False)
        self.product = Product.objects.create(
            name="Test amplifier",
            slug="test-amplifier",
            brand="Pioneer",
            model_number="TA-1",
            category=self.category,
            description="Shop amplifier.",
            specifications={"channels": "1"},
            price_type=PriceType.FIXED,
            public_price=Decimal("48000.00"),
            featured=True,
        )
        ProductImage.objects.create(
            product=self.product,
            image_url="https://example.com/amp.jpg",
            alt_text="Amplifier",
            is_primary=True,
        )
        Product.objects.create(
            name="Hidden product",
            slug="hidden-product",
            category=self.category,
            price_type=PriceType.ON_REQUEST,
            active=False,
        )
        self.customer = User.objects.create_user(
            email="amina@example.com",
            password="BassAddict-test-1",
        )
        self.other = User.objects.create_user(
            email="john@example.com",
            password="BassAddict-test-1",
        )
        CustomerPrice.objects.create(
            customer=self.customer,
            product=self.product,
            price=Decimal("44000.00"),
            note="Repeat customer",
        )
        CustomerPrice.objects.create(
            customer=self.other,
            product=self.product,
            price=Decimal("43000.00"),
            note="Other customer",
        )

    def test_anonymous_categories_hide_inactive(self):
        response = self.client.get(reverse("category-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        slugs = {item["slug"] for item in response.data}
        self.assertEqual(slugs, {"amplifiers"})

    def test_anonymous_products_hide_inactive_and_private_prices(self):
        response = self.client.get(reverse("product-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        slugs = [item["slug"] for item in response.data]
        self.assertEqual(slugs, ["test-amplifier"])
        payload = response.data[0]
        self.assertEqual(payload["public_price"], "48000.00")
        self.assertEqual(payload["primary_image"]["image_url"], "https://example.com/amp.jpg")
        self.assertNotIn("customer_price", payload)
        self.assertNotIn("44000.00", str(response.data))
        self.assertNotIn("43000.00", str(response.data))

        filtered = self.client.get(
            reverse("product-list"),
            {"category": "amplifiers", "brand": "pioneer", "featured": "true"},
        )
        self.assertEqual(len(filtered.data), 1)
        missed = self.client.get(reverse("product-list"), {"category": "hidden"})
        self.assertEqual(missed.data, [])

    def test_product_detail_is_public_and_has_no_customer_price(self):
        response = self.client.get(reverse("product-detail", args=["test-amplifier"]))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["name"], "Test amplifier")
        self.assertEqual(response.data["specifications"], {"channels": "1"})
        self.assertEqual(response.data["images"][0]["image_url"], "https://example.com/amp.jpg")
        self.assertNotIn("44000.00", str(response.data))
        self.assertEqual(
            self.client.get(reverse("product-detail", args=["hidden-product"])).status_code,
            status.HTTP_404_NOT_FOUND,
        )

        self.client.force_authenticate(self.customer)
        authed = self.client.get(reverse("product-detail", args=["test-amplifier"]))
        self.assertEqual(authed.status_code, status.HTTP_200_OK)
        self.assertNotIn("44000.00", str(authed.data))

    def test_customer_sees_only_own_prices(self):
        anonymous = self.client.get(reverse("my-prices"))
        self.assertEqual(anonymous.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.force_authenticate(self.customer)
        response = self.client.get(reverse("my-prices"), {"customer": self.other.pk})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["product"], "test-amplifier")
        self.assertEqual(response.data[0]["product_name"], "Test amplifier")
        self.assertEqual(response.data[0]["model_number"], "TA-1")
        self.assertEqual(response.data[0]["price"], "44000.00")
        self.assertNotIn("43000.00", str(response.data))

    def test_catalog_confirmation_flags_are_public_without_internal_source(self):
        self.product.specifications_verified = True
        self.product.specification_source = "Workshop measurement sheet"
        self.product.availability_verified = True
        self.product.public_price_verified = True
        self.product.full_clean()
        self.product.save()
        response = self.client.get(reverse("product-detail", args=[self.product.slug]))
        self.assertTrue(response.data["specifications_verified"])
        self.assertTrue(response.data["availability_verified"])
        self.assertTrue(response.data["public_price_verified"])
        self.assertNotIn("specification_source", response.data)

    def test_editing_confirmed_values_requires_reconfirmation(self):
        self.product.specifications_verified = True
        self.product.specification_source = "Manufacturer manual"
        self.product.availability_verified = True
        self.product.public_price_verified = True
        self.product.save()
        self.product.specifications = {"RMS Power": "100 W"}
        self.product.stock_status = "LOW_STOCK"
        self.product.public_price = Decimal("49000.00")
        self.product.save(update_fields=["specifications", "stock_status", "public_price"])
        self.product.refresh_from_db()
        self.assertFalse(self.product.specifications_verified)
        self.assertFalse(self.product.availability_verified)
        self.assertFalse(self.product.public_price_verified)
        self.product.specifications_verified = True
        self.product.save()
        self.product.refresh_from_db()
        self.assertTrue(self.product.specifications_verified)

    def test_specification_confirmation_requires_a_source(self):
        from django.core.exceptions import ValidationError
        self.product.specifications_verified = True
        with self.assertRaises(ValidationError):
            self.product.full_clean()

    def test_documented_pioneer_models_require_exact_identity(self):
        from apps.catalog.manufacturer_specs import apply_manufacturer_specs

        cases = [
            ("pioneer-ts-a6986s", "TS-A6968S", "90 W", "4 Ω"),
            ("pioneer-ts-w312d4", "TS-W312D4", "500 W", "Dual 4 Ohm (4 Ω per coil)"),
        ]
        for slug, model, rms, impedance in cases:
            with self.subTest(model=model):
                product = Product(slug=slug, brand="Pioneer", model_number=model)
                self.assertTrue(apply_manufacturer_specs(product))
                self.assertEqual(product.specifications["RMS power"], rms)
                self.assertEqual(product.specifications["Impedance"], impedance)
                self.assertIn("pioneercarentertainment.com/products/", product.specification_source)
                self.assertTrue(product.specifications_verified)
                product.model_number = "Different model"
                self.assertFalse(apply_manufacturer_specs(product))
                product.model_number = model
                product.brand = "Different brand"
                self.assertFalse(apply_manufacturer_specs(product))

    def test_manufacturer_verification_preview_and_apply_preserve_owner_data(self):
        from io import StringIO
        from django.core.management import call_command
        product = Product.objects.create(name="Pioneer sub", slug="pioneer-ts-w3254-sub", brand="Pioneer",
            model_number="TS-W32S4", category=self.category, specifications={"Old": "Value"},
            price_type=PriceType.ON_REQUEST)
        output = StringIO()
        call_command("verify_manufacturer_catalog", "--replace-unverified", stdout=output)
        product.refresh_from_db()
        self.assertEqual(product.specifications, {"Old": "Value"})
        call_command("verify_manufacturer_catalog", "--apply", stdout=StringIO())
        product.refresh_from_db()
        self.assertFalse(product.specifications_verified)
        call_command("verify_manufacturer_catalog", "--apply", "--replace-unverified", stdout=StringIO())
        product.refresh_from_db()
        self.assertTrue(product.specifications_verified)
        self.assertEqual(product.specifications["RMS power"], "400 W")
        self.assertIn("pioneer-car.eu", product.specification_source)
        self.assertIsNone(product.public_price)
        self.assertFalse(product.availability_verified)
        product.specifications = {"Workshop": "Verified"}
        product.specification_source = "Workshop manual"
        product.save()
        product.specifications_verified = True
        product.save()
        call_command("verify_manufacturer_catalog", "--apply", "--replace-unverified", stdout=StringIO())
        product.refresh_from_db()
        self.assertEqual(product.specifications, {"Workshop": "Verified"})
