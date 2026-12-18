from decimal import Decimal

from django.core.cache import cache
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.accounts.models import User
from apps.catalog.models import Category, PriceType, Product
from apps.enquiries.models import Enquiry, EnquiryStatus, EnquiryType


class EnquiryApiTests(APITestCase):
    def setUp(self):
        super().setUp()
        cache.clear()
        self.customer = User.objects.create_user(
            email="amina@example.com",
            password="BassAddict-test-1",
        )
        self.other = User.objects.create_user(
            email="john@example.com",
            password="BassAddict-test-1",
        )
        category = Category.objects.create(name="Amplifiers", slug="amplifiers")
        self.product = Product.objects.create(
            name="Test amplifier",
            slug="test-amplifier",
            category=category,
            price_type=PriceType.FIXED,
            public_price=Decimal("48000.00"),
        )
        Enquiry.objects.create(
            customer=self.other,
            enquiry_type=EnquiryType.GENERAL,
            message="Other customer enquiry",
            owner_response="Call John",
            offered_price=Decimal("1000.00"),
        )

    def test_customer_creates_enquiry_without_owner_fields(self):
        anonymous = self.client.post(
            reverse("enquiry-create"),
            {"enquiry_type": EnquiryType.GENERAL, "message": "Hello"},
            format="json",
        )
        self.assertEqual(anonymous.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.force_authenticate(self.customer)
        response = self.client.post(
            reverse("enquiry-create"),
            {
                "enquiry_type": EnquiryType.PRODUCT,
                "product": self.product.slug,
                "quantity": 2,
                "vehicle": "Toyota Axio",
                "location": "Nairobi",
                "message": "Is this in stock?",
                "status": EnquiryStatus.COMPLETED,
                "owner_response": "Forged reply",
                "offered_price": "1.00",
                "delivery_fee": "5.00",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["status"], EnquiryStatus.NEW)
        self.assertEqual(response.data["product"], "test-amplifier")
        self.assertEqual(response.data["quantity"], 2)
        self.assertEqual(response.data["owner_response"], "")
        self.assertIsNone(response.data["offered_price"])
        self.assertIsNone(response.data["delivery_fee"])

    def test_customer_lists_only_own_enquiries(self):
        Enquiry.objects.create(
            customer=self.customer,
            enquiry_type=EnquiryType.INSTALLATION,
            message="Install this weekend",
        )
        anonymous = self.client.get(reverse("my-enquiries"))
        self.assertEqual(anonymous.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.force_authenticate(self.customer)
        response = self.client.get(reverse("my-enquiries"), {"customer": self.other.pk})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["message"], "Install this weekend")
        self.assertNotIn("Call John", str(response.data))
        self.assertNotIn("1000.00", str(response.data))

    def test_installation_details_are_structured_and_private(self):
        from datetime import datetime, timedelta
        from zoneinfo import ZoneInfo
        today = datetime.now(ZoneInfo("Africa/Nairobi")).date()
        self.client.force_authenticate(self.customer)
        payload = {
            "enquiry_type": "INSTALLATION", "message": "Please assess the wiring",
            "requested_service": "DSP tuning", "preferred_date": str(today + timedelta(days=2)),
            "alternative_date": str(today + timedelta(days=4)), "preferred_time": "10:30",
            "existing_equipment": "Factory head unit", "new_equipment": "DSP",
        }
        response = self.client.post(reverse("enquiry-create"), payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        record = Enquiry.objects.get(pk=response.data["id"])
        self.assertEqual(record.customer, self.customer)
        self.assertEqual(record.requested_service, "DSP tuning")
        self.assertEqual(str(record.preferred_date), payload["preferred_date"])
        self.assertEqual(record.existing_equipment, "Factory head unit")
        self.client.force_authenticate(self.other)
        response = self.client.get(reverse("my-enquiries"))
        self.assertNotIn(record.pk, [row["id"] for row in response.data])

    def test_installation_dates_and_type_are_validated(self):
        from datetime import datetime, timedelta
        from zoneinfo import ZoneInfo
        today = datetime.now(ZoneInfo("Africa/Nairobi")).date()
        self.client.force_authenticate(self.customer)
        base = {"enquiry_type": "INSTALLATION", "message": "Request"}
        for changes in [
            {"preferred_date": str(today - timedelta(days=1))},
            {"preferred_date": str(today), "alternative_date": str(today)},
            {"alternative_date": str(today + timedelta(days=1))},
            {"enquiry_type": "GENERAL", "requested_service": "DSP tuning"},
            {"preferred_date": "2026-02-31"},
        ]:
            with self.subTest(changes=changes):
                response = self.client.post(reverse("enquiry-create"), {**base, **changes}, format="json")
                self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_installation_catalog_products_are_validated_and_snapshotted(self):
        self.client.force_authenticate(self.customer)
        payload = {"enquiry_type": "INSTALLATION", "message": "Install these",
                   "requested_products": [{"slug": self.product.slug, "quantity": 2, "name": "Forged"}]}
        response = self.client.post(reverse("enquiry-create"), payload, format="json")
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data["requested_products"], [{
            "slug": self.product.slug, "quantity": 2, "name": self.product.name,
            "model_number": self.product.model_number,
        }])
        self.product.name = "Renamed"
        self.product.save()
        self.assertEqual(Enquiry.objects.get(pk=response.data["id"]).requested_products[0]["name"], "Test amplifier")
        for products in ([{"slug": "missing", "quantity": 1}],
                         [{"slug": self.product.slug, "quantity": 0}],
                         [{"slug": self.product.slug, "quantity": 1}] * 2):
            with self.subTest(products=products):
                result = self.client.post(reverse("enquiry-create"), {**payload, "requested_products": products}, format="json")
                self.assertEqual(result.status_code, 400)
        result = self.client.post(reverse("enquiry-create"), {**payload, "enquiry_type": "GENERAL"}, format="json")
        self.assertEqual(result.status_code, 400)
