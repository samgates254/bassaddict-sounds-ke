"""Run via manage.py shell only with config.settings.e2e."""
import os

if os.environ.get("DJANGO_SETTINGS_MODULE") != "config.settings.e2e":
    raise RuntimeError("Browser fixtures require config.settings.e2e")

from apps.accounts.models import User
from apps.services.models import FitmentRecord

user, _ = User.objects.get_or_create(email="browser-test@example.com")
user.set_password("Browser-Test-Password-82")
user.save()
FitmentRecord.objects.update_or_create(
    make="Test Make", model="Test Model", year=2016, variant="X",
    defaults={"verified": True, "published": True, "speaker_sizes": "Test fixture only"},
)
