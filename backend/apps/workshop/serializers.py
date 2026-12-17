from rest_framework import serializers
from .models import VehicleFitment, WarrantyRecord


class FitmentSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_slug = serializers.CharField(source="product.slug", read_only=True)

    class Meta:
        model = VehicleFitment
        fields = ["product_name", "product_slug", "make", "model", "year", "variant", "notes"]
        read_only_fields = fields


class WarrantySerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = WarrantyRecord
        fields = ["reference", "product_name", "installed_on", "expires_on", "terms", "revoked"]
        read_only_fields = fields
