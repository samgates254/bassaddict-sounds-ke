"""Isolated settings for local browser tests. Never use for deployment."""
from .base import *  # noqa: F403
import os

DEBUG = True
SECRET_KEY = "bassaddict-e2e-only-secret-key-never-use-in-production"
ALLOWED_HOSTS = ["127.0.0.1", "localhost"]
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": os.getenv("E2E_DB_PATH", str(BASE_DIR / ".e2e.sqlite3")),
    }
}
EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"
STOREFRONT_URL = "http://127.0.0.1:28768"

# Browser tests can opt into an isolated file mailbox.
if os.getenv("E2E_EMAIL_DIR"):
    EMAIL_BACKEND = "django.core.mail.backends.filebased.EmailBackend"
    EMAIL_FILE_PATH = os.environ["E2E_EMAIL_DIR"]
    EMAIL_VERIFICATION_REQUIRED = True
