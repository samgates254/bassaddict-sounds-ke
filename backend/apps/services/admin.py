"""Django Admin for workshop services."""

from django.contrib import admin
from django import forms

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


class InstallationProjectForm(forms.ModelForm):
    confirm_changed_pair = forms.BooleanField(
        required=False, label="I reviewed the changed image pair",
        help_text="Required when replacing images in an already confirmed pair."
    )

    class Meta:
        model = InstallationProject
        fields = "__all__"

    def clean(self):
        data = super().clean()
        if (self.instance.pk and self.initial.get("before_image_pair_confirmed")
                and data.get("before_image_pair_confirmed")
                and {"image_url", "before_image_url"}.intersection(self.changed_data)
                and not data.get("confirm_changed_pair")):
            self.add_error("confirm_changed_pair", "Review the changed image pair before publishing it.")
        return data


@admin.register(InstallationProject)
class InstallationProjectAdmin(admin.ModelAdmin):
    form = InstallationProjectForm
    list_display = ("title", "category", "published", "image_permission_confirmed", "before_image_pair_confirmed", "sort_order")
    list_filter = ("category", "published")
    search_fields = ("title", "vehicle")
    filter_horizontal = ("equipment",)


@admin.register(WarrantyRecord)
class WarrantyRecordAdmin(admin.ModelAdmin):
    list_display = ("reference", "customer", "product", "installation_date", "expiry_date", "status")
    list_filter = ("status",)
    search_fields = ("reference", "serial_number", "customer__email", "product__name")
    autocomplete_fields = ("customer", "product")


from .models import ServiceRecord, CustomerNotification


@admin.register(ServiceRecord)
class ServiceRecordAdmin(admin.ModelAdmin):
    list_display = ("customer", "vehicle", "performed_on", "next_inspection")
    list_filter = ("performed_on", "next_inspection")
    search_fields = ("customer__email", "services", "vehicle__make", "vehicle__model")
    autocomplete_fields = ("customer", "vehicle")


@admin.register(CustomerNotification)
class CustomerNotificationAdmin(admin.ModelAdmin):
    list_display = ("customer", "message", "read", "created_at")
    readonly_fields = ("created_at",)
    search_fields = ("customer__email", "message")
    autocomplete_fields = ("customer",)


from .models import EquipmentPackage


@admin.register(EquipmentPackage)
class EquipmentPackageAdmin(admin.ModelAdmin):
    list_display = ("title", "sound_goal", "published", "sort_order")
    list_filter = ("published", "sound_goal")
    list_editable = ("published", "sort_order")
    search_fields = ("title", "description", "sound_goal")
    filter_horizontal = ("equipment",)
