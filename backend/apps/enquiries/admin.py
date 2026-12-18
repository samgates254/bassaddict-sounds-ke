"""Django Admin for customer enquiries."""

from django.contrib import admin

from .models import Enquiry


@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "customer",
        "enquiry_type",
        "status",
        "product",
        "location",
        "preferred_date",
        "message_preview",
        "created_at",
    )
    list_editable = ("status",)
    list_filter = ("enquiry_type", "status", "preferred_date", "created_at")
    list_select_related = ("customer", "product")
    search_fields = (
        "message",
        "owner_response",
        "location",
        "vehicle",
        "requested_service", "existing_equipment", "new_equipment",
        "customer__email",
        "customer__first_name",
        "customer__last_name",
        "product__name",
        "customer__phone",
    )
    ordering = ("-created_at",)
    date_hierarchy = "created_at"
    autocomplete_fields = ("customer", "product")
    readonly_fields = ("created_at", "updated_at", "requested_products")
    fieldsets = (
        (
            None,
            {
                "fields": (
                    "customer",
                    "enquiry_type",
                    "status",
                    "product",
                    "quantity",
                )
            },
        ),
        ("Request", {"fields": ("garage_vehicle", "vehicle", "location", "message")}),
        ("Installation planning", {"fields": ("requested_service", "preferred_date", "alternative_date",
            "preferred_time", "existing_equipment", "new_equipment", "requested_products"),
            "description": "Requested dates are subject to workshop confirmation."}),
        (
            "Quote",
            {
                "fields": ("owner_response", "offered_price", "delivery_fee"),
                "description": "A quote is not a payment or an order.",
            },
        ),
        ("Dates", {"fields": ("created_at", "updated_at")}),
    )

    @admin.display(description="Message")
    def message_preview(self, enquiry):
        text = " ".join(enquiry.message.split())
        if len(text) <= 80:
            return text
        return f"{text[:77]}…"
