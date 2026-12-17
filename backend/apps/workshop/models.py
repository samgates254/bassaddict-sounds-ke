from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models


class VehicleFitment(models.Model):
    product = models.ForeignKey("catalog.Product", on_delete=models.PROTECT, related_name="fitments")
    make = models.CharField(max_length=100)
    model = models.CharField(max_length=100)
    year = models.PositiveSmallIntegerField()
    variant = models.CharField(max_length=120, blank=True)
    notes = models.TextField(help_text="Verified mounting and integration requirements.")
    verified = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["make", "model", "year", "product__name"]
        constraints = [models.UniqueConstraint(fields=["product", "make", "model", "year", "variant"], name="unique_vehicle_fitment")]

    def __str__(self):
        return f"{self.make} {self.model} {self.year} — {self.product}"


class WarrantyRecord(models.Model):
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="warranty_records")
    product = models.ForeignKey("catalog.Product", on_delete=models.PROTECT)
    reference = models.CharField(max_length=80, unique=True)
    serial_number = models.CharField(max_length=120, blank=True)
    installed_on = models.DateField()
    expires_on = models.DateField()
    terms = models.TextField(blank=True)
    revoked = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-installed_on", "reference"]

    def __str__(self):
        return self.reference

    def clean(self):
        super().clean()
        if self.installed_on and self.expires_on and self.expires_on < self.installed_on:
            raise ValidationError({"expires_on": "Expiry must be on or after installation."})
