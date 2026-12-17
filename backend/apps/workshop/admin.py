from django.contrib import admin
from .models import VehicleFitment, WarrantyRecord


@admin.register(VehicleFitment)
class VehicleFitmentAdmin(admin.ModelAdmin):
    list_display = ("make", "model", "year", "variant", "product", "verified")
    list_filter = ("verified", "make", "year")
    search_fields = ("make", "model", "product__name", "variant")
    autocomplete_fields = ("product",)


@admin.register(WarrantyRecord)
class WarrantyRecordAdmin(admin.ModelAdmin):
    list_display = ("reference", "customer", "product", "installed_on", "expires_on", "revoked")
    list_filter = ("revoked", "expires_on")
    search_fields = ("reference", "customer__email", "product__name")
    autocomplete_fields = ("customer", "product")
    readonly_fields = ("updated_at",)
