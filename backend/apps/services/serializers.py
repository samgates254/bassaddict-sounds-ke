"""Public workshop service serializer."""

from rest_framework import serializers

from .models import Service


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ("name", "slug", "description", "featured", "sort_order")


from .models import FitmentRecord, InstallationProject, WarrantyRecord


class FitmentSerializer(serializers.ModelSerializer):
    equipment = serializers.SlugRelatedField(many=True, read_only=True, slug_field="slug")

    class Meta:
        model = FitmentRecord
        fields = ("id", "make", "model", "year", "variant", "speaker_sizes", "mounting",
                  "head_unit", "adapters", "enclosure", "limitations", "equipment")


class InstallationProjectSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source="get_category_display", read_only=True)
    equipment = serializers.SlugRelatedField(many=True, read_only=True, slug_field="slug")

    class Meta:
        model = InstallationProject
        fields = ("id", "title", "category", "category_label", "description", "vehicle",
                  "image_url", "before_image_url", "equipment")


class WarrantySerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = WarrantyRecord
        fields = ("reference", "product_name", "serial_number", "installation_date",
                  "expiry_date", "terms", "status", "service_history")


from .models import SavedSystem
from apps.catalog.models import Product


class SystemVehicleSerializer(serializers.Serializer):
    make = serializers.CharField(max_length=100, allow_blank=True)
    model = serializers.CharField(max_length=100, allow_blank=True)
    year = serializers.CharField(max_length=4, allow_blank=True)
    variant = serializers.CharField(max_length=100, allow_blank=True)

    def validate_year(self, value):
        from django.utils import timezone
        if value and (not value.isdigit() or not 1900 <= int(value) <= timezone.now().year + 1):
            raise serializers.ValidationError("Enter a valid vehicle year.")
        return value


class SystemItemSerializer(serializers.Serializer):
    slug = serializers.SlugField(max_length=220)
    quantity = serializers.IntegerField(min_value=1, max_value=99)


class SavedSystemSerializer(serializers.ModelSerializer):
    vehicle = SystemVehicleSerializer()
    items = SystemItemSerializer(many=True, max_length=100)
    installation = serializers.ListField(child=serializers.ChoiceField(choices=[
        "Equipment only", "Professional installation", "Custom enclosure",
        "Sound deadening", "DSP tuning", "Vehicle fitment assessment",
    ]), max_length=6)
    goal = serializers.ChoiceField(choices=["Daily Driver", "Deep Bass", "Sound Quality", "High Output", "Balanced System", "Premium Custom Build"])
    budget = serializers.ChoiceField(choices=["Under KSh 20,000", "KSh 20,000–50,000", "KSh 50,000–100,000", "Above KSh 100,000", "Need Expert Advice"])

    class Meta:
        model = SavedSystem
        fields = ("id", "name", "vehicle", "goal", "budget", "installation", "items", "notes", "updated_at")
        read_only_fields = ("id", "updated_at")

    def validate_items(self, items):
        slugs = [item["slug"] for item in items]
        if len(slugs) != len(set(slugs)):
            raise serializers.ValidationError("Duplicate equipment.")
        if Product.objects.filter(active=True, slug__in=slugs).count() != len(slugs):
            raise serializers.ValidationError("One or more products are no longer available in the catalog.")
        return items

    def validate(self, data):
        if "Equipment only" in data.get("installation", []) and len(data["installation"]) > 1:
            raise serializers.ValidationError({"installation": "Equipment only cannot be combined with installation."})
        return data
