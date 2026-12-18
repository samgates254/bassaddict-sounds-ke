"""Workshop services the owner publishes. No seeded service copy."""

from django.conf import settings
from django.db import models


class Service(models.Model):
    name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=180, unique=True)
    description = models.TextField(blank=True)
    active = models.BooleanField(default=True)
    featured = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order", "name"]

    def __str__(self):
        return self.name


class InstallationProject(models.Model):
    class Category(models.TextChoices):
        SUB = "SUB", "Custom subwoofer installations"
        AMP = "AMP", "Amplifier installations"
        SPEAKERS = "SPEAKERS", "Speaker upgrades"
        HEAD = "HEAD", "Head unit installations"
        DSP = "DSP", "DSP tuning"
        DEADENING = "DEADENING", "Sound deadening"
        ENCLOSURE = "ENCLOSURE", "Custom enclosures"
        SYSTEM = "SYSTEM", "Complete sound systems"

    title = models.CharField(max_length=180)
    category = models.CharField(max_length=20, choices=Category.choices)
    description = models.TextField(blank=True)
    vehicle = models.CharField(max_length=150, blank=True, help_text="Omit identifying details.")
    equipment = models.ManyToManyField("catalog.Product", blank=True)
    image_url = models.URLField(max_length=500)
    video_url = models.URLField(max_length=500, blank=True, help_text="Authorized workshop video URL.")
    services = models.ManyToManyField("Service", blank=True)
    before_image_url = models.URLField(max_length=500, blank=True)
    before_image_pair_confirmed = models.BooleanField(
        default=False, help_text="Confirm the before and after images show the same installation and both may be published."
    )
    image_permission_confirmed = models.BooleanField(default=False, help_text="Confirm permission to publish and remove plates and personal details.")
    published = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "title"]

    def __str__(self):
        return self.title

    def clean(self):
        from django.core.exceptions import ValidationError
        if self.published and not self.image_permission_confirmed:
            raise ValidationError({"published": "Confirm image publication permission first."})
        if self.before_image_pair_confirmed and (not self.before_image_url or self.before_image_url == self.image_url):
            raise ValidationError({"before_image_url": "Provide a distinct before image for the confirmed pair."})
        if self.published and self.before_image_url and not self.before_image_pair_confirmed:
            raise ValidationError({"before_image_pair_confirmed": "Confirm the image pair and publication permission first."})


class FitmentRecord(models.Model):
    make = models.CharField(max_length=100)
    model = models.CharField(max_length=100)
    year = models.PositiveSmallIntegerField()
    variant = models.CharField(max_length=120, blank=True)
    speaker_sizes = models.TextField(blank=True)
    mounting = models.TextField(blank=True)
    head_unit = models.TextField(blank=True)
    adapters = models.TextField(blank=True)
    enclosure = models.TextField(blank=True)
    limitations = models.TextField(blank=True)
    equipment = models.ManyToManyField("catalog.Product", blank=True)
    verified = models.BooleanField(default=False)
    published = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "make", "model", "-year", "variant"]

    def __str__(self):
        return f"{self.make} {self.model} {self.year} {self.variant}".strip()

    def clean(self):
        from django.core.exceptions import ValidationError
        from django.utils import timezone
        if self.year and not 1900 <= self.year <= timezone.now().year + 1:
            raise ValidationError({"year": "Enter a valid vehicle year."})
        if self.published and not self.verified:
            raise ValidationError({"published": "Only verified fitment may be published."})


class WarrantyRecord(models.Model):
    vehicle = models.ForeignKey("accounts.GarageVehicle", null=True, blank=True, on_delete=models.SET_NULL)
    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        CLAIM = "CLAIM", "Under review"
        CLOSED = "CLOSED", "Closed"

    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="warranties")
    product = models.ForeignKey("catalog.Product", on_delete=models.PROTECT)
    reference = models.CharField(max_length=100, unique=True)
    serial_number = models.CharField(max_length=120, blank=True)
    installation_date = models.DateField()
    expiry_date = models.DateField()
    terms = models.TextField(blank=True)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.ACTIVE)
    service_history = models.TextField(blank=True)

    class Meta:
        ordering = ["-installation_date"]

    def __str__(self):
        return self.reference

    def clean(self):
        from django.core.exceptions import ValidationError
        if self.vehicle_id and self.customer_id != self.vehicle.customer_id:
            raise ValidationError({"vehicle": "Vehicle must belong to this customer."})
        if self.installation_date and self.expiry_date and self.expiry_date < self.installation_date:
            raise ValidationError({"expiry_date": "Expiry must be on or after installation."})


class SavedSystem(models.Model):
    calculations = models.JSONField(default=list, blank=True)
    existing_equipment = models.JSONField(default=dict, blank=True)
    installation_space = models.TextField(blank=True, max_length=1000)
    garage_vehicle = models.ForeignKey("accounts.GarageVehicle", null=True, blank=True, on_delete=models.SET_NULL)
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="saved_systems")
    name = models.CharField(max_length=100)
    vehicle = models.JSONField(default=dict)
    goal = models.CharField(max_length=40)
    budget = models.CharField(max_length=40)
    installation = models.JSONField(default=list)
    items = models.JSONField(default=list)
    notes = models.TextField(blank=True, max_length=5000)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self):
        return self.name


class SavedComparison(models.Model):
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="saved_comparisons")
    name = models.CharField(max_length=100)
    slugs = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]

    def __str__(self):
        return self.name


class SavedQuoteBrief(models.Model):
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="saved_quote_briefs")
    name = models.CharField(max_length=100)
    items = models.JSONField(default=list)
    context = models.JSONField(default=dict)
    notes = models.TextField(blank=True, max_length=5000)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at", "-id"]

    def __str__(self):
        return self.name


class ServiceRecord(models.Model):
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="service_records")
    vehicle = models.ForeignKey("accounts.GarageVehicle", null=True, blank=True, on_delete=models.SET_NULL)
    performed_on = models.DateField()
    services = models.TextField()
    equipment = models.TextField(blank=True)
    calibration = models.TextField(blank=True)
    recommendations = models.TextField(blank=True)
    next_inspection = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["-performed_on"]

    def clean(self):
        from django.core.exceptions import ValidationError
        if self.vehicle_id and self.customer_id != self.vehicle.customer_id:
            raise ValidationError({"vehicle": "Vehicle must belong to this customer."})
        if self.next_inspection and self.performed_on and self.next_inspection < self.performed_on:
            raise ValidationError({"next_inspection": "Inspection must follow the service date."})

    def __str__(self):
        return f"Service on {self.performed_on}"


class CustomerNotification(models.Model):
    event_key = models.CharField(max_length=200, unique=True, null=True, blank=True)
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications")
    message = models.CharField(max_length=300)
    destination = models.CharField(max_length=200)
    read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class EquipmentPackage(models.Model):
    title = models.CharField(max_length=160)
    sound_goal = models.CharField(max_length=100)
    description = models.TextField()
    equipment = models.ManyToManyField("catalog.Product", blank=True)
    published = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "title"]

    def __str__(self):
        return self.title
