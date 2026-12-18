"""Django Admin for workshop services."""

from django.contrib import admin

from .models import Service


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("name", "featured", "active", "sort_order")
    list_editable = ("featured", "active", "sort_order")
    list_filter = ("active", "featured")
    search_fields = ("name", "slug", "description")
    ordering = ("sort_order", "name")
    prepopulated_fields = {"slug": ("name",)}
    save_on_top = True
    fieldsets = (
        (
            None,
            {
                "fields": ("name", "slug", "description"),
                "description": (
                    "Publish only work the shop actually offers. "
                    "Leave the description blank rather than adding an unverified claim."
                ),
            },
        ),
        ("Visibility", {"fields": ("featured", "active", "sort_order")}),
    )


from .models import FitmentRecord, InstallationProject, WarrantyRecord


@admin.register(FitmentRecord)
class FitmentRecordAdmin(admin.ModelAdmin):
    list_display = ("make", "model", "year", "variant", "verified", "published", "sort_order")
    list_filter = ("verified", "published", "make")
    search_fields = ("make", "model", "variant")
    filter_horizontal = ("equipment",)


@admin.register(InstallationProject)
class InstallationProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "published", "image_permission_confirmed", "sort_order")
    list_filter = ("category", "published")
    search_fields = ("title", "vehicle")
    filter_horizontal = ("equipment",)


@admin.register(WarrantyRecord)
class WarrantyRecordAdmin(admin.ModelAdmin):
    list_display = ("reference", "customer", "product", "installation_date", "expiry_date", "status")
    list_filter = ("status",)
    search_fields = ("reference", "serial_number", "customer__email", "product__name")
    autocomplete_fields = ("customer", "product")
