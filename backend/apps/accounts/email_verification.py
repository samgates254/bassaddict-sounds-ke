"""One-time, expiring verification links for newly registered customers."""

import logging
from urllib.parse import urlencode

from django.conf import settings
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.core.mail import send_mail
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode

logger = logging.getLogger(__name__)


class EmailVerificationTokenGenerator(PasswordResetTokenGenerator):
    key_salt = "bassaddict.accounts.email-verification"

    def _make_hash_value(self, user, timestamp):
        return f"{super()._make_hash_value(user, timestamp)}:{user.email_verification_pending}:{user.email_verified_at}"


verification_tokens = EmailVerificationTokenGenerator()


def safe_verification_destination(value):
    from django.utils.http import url_has_allowed_host_and_scheme
    if isinstance(value, str) and len(value) <= 1000 and value.startswith("/") and url_has_allowed_host_and_scheme(value, allowed_hosts=set()):
        return value
    return "/account"


def send_verification_email(user, next_path="/account"):
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = verification_tokens.make_token(user)
    query = urlencode({"uid": uid, "token": token, "next": safe_verification_destination(next_path)})
    link = f"{settings.STOREFRONT_URL}/verify-email?{query}"
    try:
        send_mail(
            "Verify your Bassaddict account",
            f"Confirm your email address to activate your customer account.\n\n{link}\n\n"
            "If you did not create this account, you can ignore this message.",
            settings.DEFAULT_FROM_EMAIL, [user.email], fail_silently=False,
        )
    except Exception:
        # Never log the link or token. The customer can request another message.
        logger.exception("Unable to deliver account verification email")
