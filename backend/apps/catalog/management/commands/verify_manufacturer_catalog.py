"""Preview or apply documented manufacturer specifications to existing products."""
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.catalog.manufacturer_specs import PIONEER_SPECS, apply_manufacturer_specs
from apps.catalog.models import Product


class Command(BaseCommand):
    help = "Review sourced Pioneer specifications for matching catalog models."

    def add_arguments(self, parser):
        parser.add_argument("--apply", action="store_true", help="Save the proposed changes.")
        parser.add_argument("--replace-unverified", action="store_true",
                            help="Allow replacing existing unverified specifications.")

    @transaction.atomic
    def handle(self, *args, **options):
        for product in Product.objects.filter(slug__in=PIONEER_SPECS):
            if product.specifications_verified:
                self.stdout.write(f"Skip {product.slug}: already verified")
                continue
            if product.specifications and not options["replace_unverified"]:
                self.stdout.write(f"Skip {product.slug}: existing specifications")
                continue
            if not apply_manufacturer_specs(product):
                self.stdout.write(f"Skip {product.slug}: model or brand differs")
                continue
            if options["apply"]:
                product.save(update_fields=["specifications", "specification_source", "specifications_verified"])
            self.stdout.write(f"{'Updated' if options['apply'] else 'Proposed'} {product.slug}")
