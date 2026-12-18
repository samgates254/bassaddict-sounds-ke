"""Customer authentication routes. Mounted at /api/v1/auth/."""

from django.urls import path
from rest_framework_simplejwt.views import TokenBlacklistView
from .views import SessionRefreshView

from .views import LoginView, MeView, RegisterView

urlpatterns = [
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("login/", LoginView.as_view(), name="auth-login"),
    path("refresh/", SessionRefreshView.as_view(), name="auth-refresh"),
    path("logout/", TokenBlacklistView.as_view(), name="auth-logout"),
    path("me/", MeView.as_view(), name="auth-me"),
]

from .views import ResetRequestView, ResetConfirmView
urlpatterns += [
    path("password-reset/", ResetRequestView.as_view()),
    path("password-reset/confirm/", ResetConfirmView.as_view()),
]

from .views import ProfileUpdateView
urlpatterns += [path("profile/", ProfileUpdateView.as_view())]

from .views import EmailVerificationConfirmView, EmailVerificationResendView
urlpatterns += [
    path("verify-email/", EmailVerificationConfirmView.as_view()),
    path("verify-email/resend/", EmailVerificationResendView.as_view()),
]
