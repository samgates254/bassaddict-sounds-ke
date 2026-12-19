"""Run via manage.py shell only with config.settings.e2e."""
import os
from datetime import timedelta
from django.utils import timezone

if os.environ.get("DJANGO_SETTINGS_MODULE") != "config.settings.e2e":
    raise RuntimeError("Browser fixtures require config.settings.e2e")

from apps.accounts.models import User
from apps.services.models import FitmentRecord, InstallationProject

user, _ = User.objects.get_or_create(email="browser-test@example.com")
user.set_password("Browser-Test-Password-82")
user.save()
FitmentRecord.objects.update_or_create(
    make="Test Make", model="Test Model", year=2016, variant="X",
    defaults={"verified": True, "published": True, "speaker_sizes": "Test fixture only"},
)
InstallationProject.objects.update_or_create(
    title="Browser image pair fixture",
    defaults={"category": "SYSTEM", "published": True, "image_permission_confirmed": True,
              "before_image_pair_confirmed": True, "image_url": "https://example.invalid/after.svg",
              "before_image_url": "https://example.invalid/before.svg", "video_url": "https://youtu.be/abcdefghijk"},
)

from apps.accounts.models import GarageVehicle
from apps.catalog.models import Product, ProductVideo
from apps.services.models import WarrantyRecord, ServiceRecord, EquipmentPackage

demo_product = Product.objects.get(slug="pioneer-ts-w312d4")
ProductVideo.objects.update_or_create(product=demo_product, title="Browser demonstration fixture",
    defaults={"video_url": "https://youtu.be/abcdefghijk", "published": True, "permission_confirmed": True})
package, _ = EquipmentPackage.objects.update_or_create(title="Browser bass package fixture",
    defaults={"sound_goal": "Deep Bass", "description": "Browser test package only", "published": True})
package.equipment.set(Product.objects.filter(slug__in=["pioneer-ts-w312d4", "pioneer-ts-w3254-sub"]))

vehicle, _ = GarageVehicle.objects.get_or_create(customer=user, make="Test Make", model="Test Model", year=2016)
product = Product.objects.filter(active=True).first()
if product:
    WarrantyRecord.objects.get_or_create(reference="BROWSER-TEST-ONLY", defaults={
        "customer": user, "vehicle": vehicle, "product": product,
        "installation_date": "2025-01-01", "expiry_date": "2030-01-01",
        "terms": "Browser fixture only",
    })
    ServiceRecord.objects.update_or_create(customer=user, vehicle=vehicle, performed_on="2025-06-01",
        services="Browser inspection fixture", defaults={"equipment": "Browser fitted equipment",
            "next_inspection": timezone.localdate() + timedelta(days=14)})

from apps.services.models import CustomerNotification
CustomerNotification.objects.get_or_create(customer=user, event_key="browser-panel-fixture",
    defaults={"message": "Workshop panel fixture", "destination": "/account/history"})
