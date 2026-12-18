from django.core.cache import cache
from django.urls import reverse
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from apps.accounts.models import User, UserRole


class AuthApiTests(APITestCase):
    password = "BassAddict-test-1"

    def setUp(self):
        super().setUp()
        cache.clear()

    def test_register_creates_customer(self):
        response = self.client.post(
            reverse("auth-register"),
            {
                "email": "Customer@Example.com",
                "password": self.password,
                "password_confirm": self.password,
                "first_name": "Amina",
                "phone": "0712345678",
                "role": UserRole.OWNER,
                "is_staff": True,
                "is_superuser": True,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertNotIn("password", response.data)
        self.assertEqual(response.data["email"], "customer@example.com")
        self.assertEqual(response.data["role"], UserRole.CUSTOMER)
        self.assertEqual(response.data["profile"]["vehicle_make"], "")
        user = User.objects.get(email="customer@example.com")
        self.assertTrue(user.is_active)
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)
        self.assertEqual(user.role, UserRole.CUSTOMER)
        self.assertTrue(user.profile.pk)

    def test_duplicate_email_is_rejected(self):
        payload = {
            "email": "amina@example.com",
            "password": self.password,
            "password_confirm": self.password,
        }
        first = self.client.post(reverse("auth-register"), payload, format="json")
        self.assertEqual(first.status_code, status.HTTP_201_CREATED)
        second = self.client.post(
            reverse("auth-register"),
            {**payload, "email": "Amina@Example.com"},
            format="json",
        )
        self.assertEqual(second.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(User.objects.filter(email="amina@example.com").count(), 1)

    def test_login_refresh_and_me(self):
        User.objects.create_user(email="amina@example.com", password=self.password)

        wrong = self.client.post(
            reverse("auth-login"),
            {"email": "amina@example.com", "password": "wrong-password"},
            format="json",
        )
        self.assertEqual(wrong.status_code, status.HTTP_401_UNAUTHORIZED)

        login = self.client.post(
            reverse("auth-login"),
            {"email": "Amina@Example.com", "password": self.password},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        self.assertIn("access", login.data)
        self.assertIn("refresh", login.data)
        self.assertNotIn("password", login.data)

        unauthenticated = self.client.get(reverse("auth-me"))
        self.assertEqual(unauthenticated.status_code, status.HTTP_401_UNAUTHORIZED)

        refresh = self.client.post(
            reverse("auth-refresh"),
            {"refresh": login.data["refresh"]},
            format="json",
        )
        self.assertEqual(refresh.status_code, status.HTTP_200_OK)
        self.assertIn("access", refresh.data)

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        me = self.client.get(reverse("auth-me"))
        self.assertEqual(me.status_code, status.HTTP_200_OK)
        self.assertEqual(me.data["email"], "amina@example.com")
        self.assertIn("profile", me.data)
        self.assertNotIn("is_superuser", me.data)
        self.assertNotIn("password", me.data)

    def test_logout_revokes_refresh_token(self):
        User.objects.create_user(email="amina@example.com", password=self.password)
        login = self.client.post(reverse("auth-login"), {"email": "amina@example.com", "password": self.password}, format="json")
        refresh = login.data["refresh"]
        self.assertEqual(self.client.post(reverse("auth-logout"), {"refresh": refresh}, format="json").status_code, 200)
        self.assertEqual(self.client.post(reverse("auth-refresh"), {"refresh": refresh}, format="json").status_code, 401)

    def test_password_reset_revokes_existing_sessions(self):
        from django.contrib.auth.tokens import default_token_generator
        from django.utils.encoding import force_bytes
        from django.utils.http import urlsafe_base64_encode
        user = User.objects.create_user(email="amina@example.com", password=self.password)
        login = self.client.post(reverse("auth-login"), {"email": user.email, "password": self.password}, format="json")
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)
        reset = self.client.post("/api/v1/auth/password-reset/confirm/", {
            "uid": uid, "token": token, "password": "Another-Strong-Password-82"
        }, format="json")
        self.assertEqual(reset.status_code, 200)
        self.assertEqual(self.client.post(reverse("auth-refresh"), {"refresh": login.data["refresh"]}, format="json").status_code, 401)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        self.assertEqual(self.client.get(reverse("auth-me")).status_code, 401)

    def test_reset_rejects_malformed_inputs(self):
        response = self.client.post("/api/v1/auth/password-reset/confirm/", {
            "uid": [], "token": {"unexpected": True}, "password": None
        }, format="json")
        self.assertEqual(response.status_code, 400)

    @override_settings(
        EMAIL_VERIFICATION_REQUIRED=True,
        EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
        STOREFRONT_URL="https://bassaddict.example",
    )
    def test_email_verification_is_single_use_and_preserves_existing_accounts(self):
        from django.core import mail
        from urllib.parse import parse_qs, urlparse
        payload = {"email": "verify@example.com", "password": "StrongBassPass123!",
                   "password_confirm": "StrongBassPass123!"}
        with self.captureOnCommitCallbacks(execute=True):
            response = self.client.post("/api/v1/auth/register/", payload, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertTrue(response.data["verification_required"])
        user = User.objects.get(email=payload["email"])
        self.assertFalse(user.is_active)
        self.assertTrue(user.email_verification_pending)
        self.assertEqual(self.client.post("/api/v1/auth/login/", {
            "email": user.email, "password": payload["password"]}, format="json").status_code, 401)
        link = next(line for line in mail.outbox[-1].body.splitlines() if line.startswith("https://"))
        query = parse_qs(urlparse(link).query)
        data = {key: value[0] for key, value in query.items()}
        self.assertEqual(self.client.post("/api/v1/auth/verify-email/", data, format="json").status_code, 200)
        user.refresh_from_db()
        self.assertTrue(user.is_active)
        self.assertIsNotNone(user.email_verified_at)
        self.assertFalse(user.email_verification_pending)
        self.assertEqual(self.client.post("/api/v1/auth/verify-email/", data, format="json").status_code, 400)
        self.assertEqual(self.client.post("/api/v1/auth/login/", {
            "email": user.email, "password": payload["password"]}, format="json").status_code, 200)

    @override_settings(
        EMAIL_VERIFICATION_REQUIRED=True, EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    )
    def test_resend_does_not_reactivate_disabled_or_disclose_accounts(self):
        from django.core import mail
        mail.get_connection()
        mail.outbox.clear()
        disabled = User.objects.create_user(email="disabled@example.com", password="StrongBassPass123!", is_active=False)
        unknown = self.client.post("/api/v1/auth/verify-email/resend/", {"email": "missing@example.com"}, format="json")
        response = self.client.post("/api/v1/auth/verify-email/resend/", {"email": disabled.email}, format="json")
        self.assertEqual(response.data, unknown.data)
        self.assertEqual(len(mail.outbox), 0)
        self.assertEqual(self.client.post("/api/v1/auth/verify-email/", {
            "uid": "invalid", "token": "invalid"}, format="json").status_code, 400)

    @override_settings(EMAIL_VERIFICATION_REQUIRED=True, EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend")
    def test_resend_only_pending_and_expired_links_are_rejected(self):
        from django.core import mail
        from django.utils.encoding import force_bytes
        from django.utils.http import urlsafe_base64_encode
        from apps.accounts.email_verification import verification_tokens
        pending = User.objects.create_user(email="pending@example.com", password="StrongBassPass123!",
                                           is_active=False, email_verification_pending=True)
        mail.get_connection()
        mail.outbox.clear()
        response = self.client.post("/api/v1/auth/verify-email/resend/", {"email": pending.email}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(mail.outbox), 1)
        token = verification_tokens.make_token(pending)
        uid = urlsafe_base64_encode(force_bytes(pending.pk))
        with override_settings(PASSWORD_RESET_TIMEOUT=-1):
            response = self.client.post("/api/v1/auth/verify-email/", {"uid": uid, "token": token}, format="json")
        self.assertEqual(response.status_code, 400)
        pending.refresh_from_db()
        self.assertFalse(pending.is_active)
