"""Customer registration, JWT login, and the current-user profile."""

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import (
    EmailTokenObtainPairSerializer,
    RegisterSerializer,
    UserSerializer,
)


class RegisterView(generics.CreateAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "register"

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class LoginView(TokenObtainPairView):
    permission_classes = [permissions.AllowAny]
    serializer_class = EmailTokenObtainPairSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"


class MeView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


from .models import GarageVehicle, FavoriteProduct
from .serializers import GarageVehicleSerializer, FavoriteProductSerializer


class PrivateRecordsMixin:
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.model.objects.filter(customer=self.request.user)

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)


class GarageListView(PrivateRecordsMixin, generics.ListCreateAPIView):
    model = GarageVehicle
    serializer_class = GarageVehicleSerializer


class GarageDetailView(PrivateRecordsMixin, generics.RetrieveUpdateDestroyAPIView):
    model = GarageVehicle
    serializer_class = GarageVehicleSerializer


class FavoriteListView(PrivateRecordsMixin, generics.ListCreateAPIView):
    model = FavoriteProduct
    serializer_class = FavoriteProductSerializer


class FavoriteDetailView(PrivateRecordsMixin, generics.RetrieveDestroyAPIView):
    model = FavoriteProduct
    serializer_class = FavoriteProductSerializer


from rest_framework.views import APIView
from rest_framework.throttling import ScopedRateThrottle
from rest_framework import serializers


class ResetRequestView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "register"

    def post(self, request):
        from django.contrib.auth import get_user_model
        from django.contrib.auth.tokens import default_token_generator
        from django.utils.http import urlsafe_base64_encode
        from django.utils.encoding import force_bytes
        from django.conf import settings
        from django.core.mail import send_mail
        from rest_framework.response import Response
        email = serializers.EmailField().run_validation(request.data.get("email", ""))
        user = get_user_model().objects.filter(email__iexact=email, is_active=True).first()
        if user and user.has_usable_password():
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            link = f"{settings.STOREFRONT_URL}/reset-password?uid={uid}&token={token}"
            send_mail("Bassaddict password reset", f"Use this link to reset your password: {link}", settings.DEFAULT_FROM_EMAIL, [user.email], fail_silently=True)
        return Response({"detail": "If the account exists, a reset link will be sent."})


class ResetConfirmView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "register"

    def post(self, request):
        from django.contrib.auth import get_user_model
        from django.contrib.auth.tokens import default_token_generator
        from django.contrib.auth.password_validation import validate_password
        from django.core.exceptions import ValidationError
        from django.utils.http import urlsafe_base64_decode
        from rest_framework.response import Response
        try:
            uid = urlsafe_base64_decode(request.data.get("uid", "")).decode()
            user = get_user_model().objects.get(pk=uid, is_active=True)
        except (ValueError, TypeError, OverflowError, UnicodeError, get_user_model().DoesNotExist):
            return Response({"detail": "Invalid or expired reset link."}, status=400)
        if not default_token_generator.check_token(user, request.data.get("token", "")):
            return Response({"detail": "Invalid or expired reset link."}, status=400)
        password = request.data.get("password", "")
        try:
            validate_password(password, user)
        except ValidationError as exc:
            return Response({"detail": " ".join(exc.messages)}, status=400)
        user.set_password(password)
        user.save(update_fields=["password"])
        return Response({"detail": "Password updated."})


from .serializers import ProfileUpdateSerializer


class ProfileUpdateView(generics.UpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ProfileUpdateSerializer
    http_method_names = ["patch", "options"]

    def get_object(self):
        return self.request.user
