"""Enquiry create and customer read serializers.

Customers cannot set status, owner response, or quote amounts.
"""

from rest_framework import serializers

from apps.catalog.models import Product

from .models import Enquiry, EnquiryStatus


class EnquirySerializer(serializers.ModelSerializer):
    product = serializers.SlugRelatedField(slug_field="slug", read_only=True)

    class Meta:
        model = Enquiry
        fields = (
            "id",
            "enquiry_type",
            "product",
            "quantity",
            "vehicle",
            "garage_vehicle",
            "location",
            "message",
            "requested_service", "preferred_date", "alternative_date", "preferred_time",
            "existing_equipment", "new_equipment", "requested_products",
            "status",
            "owner_response",
            "offered_price",
            "delivery_fee",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields


class RequestedProductSerializer(serializers.Serializer):
    slug = serializers.SlugField(max_length=220)
    quantity = serializers.IntegerField(min_value=1, max_value=99)
    name = serializers.CharField(read_only=True)
    model_number = serializers.CharField(read_only=True)


class EnquiryCreateSerializer(serializers.ModelSerializer):
    requested_service = serializers.CharField(max_length=150, required=False, allow_blank=True)
    existing_equipment = serializers.CharField(max_length=1000, required=False, allow_blank=True)
    new_equipment = serializers.CharField(max_length=1000, required=False, allow_blank=True)
    requested_products = RequestedProductSerializer(many=True, max_length=30, required=False)

    def validate_requested_products(self, items):
        slugs = [item["slug"] for item in items]
        if len(set(slugs)) != len(slugs):
            raise serializers.ValidationError("Choose each product once.")
        products = {p.slug: p for p in Product.objects.filter(active=True, slug__in=slugs)}
        if len(products) != len(slugs):
            raise serializers.ValidationError("One or more products are no longer listed.")
        return [{**item, "name": products[item["slug"]].name,
                 "model_number": products[item["slug"]].model_number} for item in items]

    def validate(self, attrs):
        from datetime import datetime
        from zoneinfo import ZoneInfo
        fields = ("requested_service", "preferred_date", "alternative_date", "preferred_time",
                  "existing_equipment", "new_equipment", "requested_products")
        if attrs.get("enquiry_type") != "INSTALLATION" and any(attrs.get(key) for key in fields):
            raise serializers.ValidationError("Installation details require an installation enquiry.")
        today = datetime.now(ZoneInfo("Africa/Nairobi")).date()
        preferred, alternative = attrs.get("preferred_date"), attrs.get("alternative_date")
        if preferred and preferred < today:
            raise serializers.ValidationError({"preferred_date": "Choose today or a later date."})
        if alternative and (not preferred or alternative < today or alternative == preferred):
            raise serializers.ValidationError({"alternative_date": "Choose a different date from today onward."})
        return attrs

    def validate_garage_vehicle(self, value):
        user = self.context["request"].user
        if value and value.customer_id != user.pk:
            raise serializers.ValidationError("Vehicle is unavailable.")
        return value

    product = serializers.SlugRelatedField(
        slug_field="slug",
        queryset=Product.objects.all(),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Enquiry
        fields = (
            "enquiry_type",
            "product",
            "quantity",
            "vehicle",
            "garage_vehicle",
            "location",
            "message",
            "requested_service", "preferred_date", "alternative_date", "preferred_time",
            "existing_equipment", "new_equipment", "requested_products",
        )

    def create(self, validated_data):
        validated_data["customer"] = self.context["request"].user
        validated_data["status"] = EnquiryStatus.NEW
        return super().create(validated_data)
