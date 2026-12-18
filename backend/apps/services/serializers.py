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
    services = serializers.SlugRelatedField(many=True, read_only=True, slug_field="slug")
    category_label = serializers.CharField(source="get_category_display", read_only=True)
    equipment = serializers.SlugRelatedField(many=True, read_only=True, slug_field="slug")
    before_image_url = serializers.SerializerMethodField()
    video_source = serializers.SerializerMethodField()

    def get_video_source(self, obj):
        from apps.catalog.models import product_video_source
        return product_video_source(obj.video_url) if obj.video_url else None

    def get_before_image_url(self, obj):
        if obj.before_image_pair_confirmed and obj.before_image_url != obj.image_url:
            return obj.before_image_url
        return ""

    class Meta:
        model = InstallationProject
        fields = ("id", "title", "category", "category_label", "description", "vehicle",
                  "image_url", "before_image_url", "video_url", "video_source", "services", "equipment")


class WarrantySerializer(serializers.ModelSerializer):
    vehicle_name = serializers.StringRelatedField(source="vehicle", read_only=True)
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = WarrantyRecord
        fields = ("id", "reference", "product_name", "serial_number", "installation_date",
                  "expiry_date", "terms", "status", "service_history", "vehicle_name")


from .models import SavedSystem, SavedComparison
from apps.catalog.serializers import ProductListSerializer


class SavedComparisonSerializer(serializers.ModelSerializer):
    slugs = serializers.ListField(child=serializers.SlugField(max_length=220), min_length=1, max_length=3)
    products = serializers.SerializerMethodField()

    class Meta:
        model = SavedComparison
        fields = ("id", "name", "slugs", "products", "created_at")
        read_only_fields = ("id", "products", "created_at")

    def validate_slugs(self, slugs):
        if len(set(slugs)) != len(slugs):
            raise serializers.ValidationError("Choose distinct products.")
        if Product.objects.filter(active=True, slug__in=slugs).count() != len(slugs):
            raise serializers.ValidationError("One or more products are no longer in the catalog.")
        return slugs

    def get_products(self, obj):
        # Resolve current catalog values when restoring an older comparison.
        products = {p.slug: p for p in Product.objects.filter(active=True, slug__in=obj.slugs)
                    .select_related("category").prefetch_related("images")}
        return ProductListSerializer([products[s] for s in obj.slugs if s in products], many=True).data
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


from .models import SavedQuoteBrief


class QuoteContextSerializer(serializers.Serializer):
    vehicle = serializers.CharField(max_length=1000, allow_blank=True, default="")
    goal = serializers.CharField(max_length=1000, allow_blank=True, default="")
    budget = serializers.CharField(max_length=1000, allow_blank=True, default="")
    installation = serializers.CharField(max_length=1000, allow_blank=True, default="")


class SavedQuoteBriefSerializer(serializers.ModelSerializer):
    items = SystemItemSerializer(many=True, max_length=30)
    context = QuoteContextSerializer()

    class Meta:
        model = SavedQuoteBrief
        fields = ("id", "name", "items", "context", "notes", "updated_at")
        read_only_fields = ("id", "updated_at")

    def validate_items(self, items):
        slugs = [item["slug"] for item in items]
        if len(set(slugs)) != len(slugs):
            raise serializers.ValidationError("Choose distinct equipment lines.")
        if Product.objects.filter(active=True, slug__in=slugs).count() != len(slugs):
            raise serializers.ValidationError("One or more products are no longer in the catalog.")
        return items

    def validate(self, attrs):
        current = self.instance
        items = attrs.get("items", current.items if current else [])
        notes = attrs.get("notes", current.notes if current else "")
        context = attrs.get("context", current.context if current else {})
        if not (items or notes.strip() or any(context.values())):
            raise serializers.ValidationError("Add equipment or quotation details first.")
        return attrs


class SavedCalculationSerializer(serializers.Serializer):
    kind = serializers.ChoiceField(choices=["RMS and impedance", "Impedance network", "Speaker size conversion",
                                           "Enclosure volume", "Electrical current estimate"])
    summary = serializers.CharField(max_length=1500, trim_whitespace=True)


class SavedSystemSerializer(serializers.ModelSerializer):
    calculations = SavedCalculationSerializer(many=True, required=False, max_length=20)

    vehicle = SystemVehicleSerializer()
    existing_equipment = serializers.DictField(child=serializers.CharField(max_length=200, allow_blank=True), required=False)

    def validate_existing_equipment(self, value):
        if set(value) - {"head_unit", "speakers", "amplifier", "subwoofer", "dsp"}:
            raise serializers.ValidationError("Unknown equipment field.")
        return value

    items = SystemItemSerializer(many=True, max_length=100)
    installation = serializers.ListField(child=serializers.ChoiceField(choices=[
        "Equipment only", "Professional installation", "Custom enclosure",
        "Sound deadening", "DSP tuning", "Vehicle fitment assessment", "Head unit integration",
    ]), max_length=7)
    goal = serializers.ChoiceField(choices=["Daily Driver", "Deep Bass", "Sound Quality", "High Output", "Balanced System", "Premium Custom Build", "Competition-Oriented Build"])
    budget = serializers.CharField(max_length=40)

    def validate_budget(self, value):
        import re
        ranges = ["Under KSh 20,000", "KSh 20,000–50,000", "KSh 50,000–100,000", "Above KSh 100,000", "Need Expert Advice"]
        if value not in ranges and not re.fullmatch(r"KSh [1-9][0-9]{0,8}", value):
            raise serializers.ValidationError("Choose a budget range or valid KSh amount.")
        return value

    class Meta:
        model = SavedSystem
        fields = ("id", "name", "vehicle", "garage_vehicle", "existing_equipment", "installation_space", "goal", "budget", "installation", "items", "notes", "calculations", "updated_at")
        read_only_fields = ("id", "updated_at")

    def validate_garage_vehicle(self, value):
        request = self.context.get("request")
        if value and (not request or value.customer_id != request.user.id):
            raise serializers.ValidationError("Vehicle is unavailable.")
        return value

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


from .models import ServiceRecord, CustomerNotification


class ServiceRecordSerializer(serializers.ModelSerializer):
    vehicle_name = serializers.StringRelatedField(source="vehicle", read_only=True)

    class Meta:
        model = ServiceRecord
        fields = ("id", "vehicle", "vehicle_name", "performed_on", "services", "equipment", "calibration", "recommendations", "next_inspection")
        read_only_fields = fields


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerNotification
        fields = ("id", "message", "destination", "read", "created_at")
        read_only_fields = ("id", "message", "destination", "created_at")


from .models import EquipmentPackage


class EquipmentPackageSerializer(serializers.ModelSerializer):
    equipment = serializers.SlugRelatedField(many=True, read_only=True, slug_field="slug")

    class Meta:
        model = EquipmentPackage
        fields = ("id", "title", "sound_goal", "description", "equipment")


class WarrantyDetailSerializer(WarrantySerializer):
    vehicle_services = serializers.SerializerMethodField()
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    class Meta(WarrantySerializer.Meta):
        fields = WarrantySerializer.Meta.fields + ("status_label", "vehicle_services")
        read_only_fields = fields

    def get_vehicle_services(self, record):
        if not record.vehicle_id:
            return []
        records = ServiceRecord.objects.filter(
            customer_id=record.customer_id,
            vehicle_id=record.vehicle_id,
            performed_on__gte=record.installation_date,
        )
        return ServiceRecordSerializer(records, many=True).data
