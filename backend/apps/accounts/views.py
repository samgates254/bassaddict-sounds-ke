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
        from django.conf import settings
        from django.db import transaction
        from .email_verification import send_verification_email
        if user.email_verification_pending:
            next_path = serializer.validated_data.get("next_path", "/account")
            transaction.on_commit(lambda: send_verification_email(user, next_path))
        return Response({**UserSerializer(user).data, "verification_required": settings.EMAIL_VERIFICATION_REQUIRED},
                        status=status.HTTP_201_CREATED)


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


    def get_queryset(self):
        return super().get_queryset().defer("photo_data")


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
        class ResetInputSerializer(serializers.Serializer):
            uid = serializers.CharField(max_length=256)
            token = serializers.CharField(max_length=256)
            password = serializers.CharField(max_length=128, trim_whitespace=False)

        data = ResetInputSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        values = data.validated_data
        try:
            uid = urlsafe_base64_decode(values["uid"]).decode()
            user = get_user_model().objects.get(pk=uid, is_active=True)
        except (ValueError, TypeError, OverflowError, UnicodeError, get_user_model().DoesNotExist):
            return Response({"detail": "Invalid or expired reset link."}, status=400)
        if not default_token_generator.check_token(user, values["token"]):
            return Response({"detail": "Invalid or expired reset link."}, status=400)
        password = values["password"]
        try:
            validate_password(password, user)
        except ValidationError as exc:
            return Response({"detail": " ".join(exc.messages)}, status=400)
        user.set_password(password)
        user.save(update_fields=["password"])
        from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken
        for outstanding in OutstandingToken.objects.filter(user=user):
            BlacklistedToken.objects.get_or_create(token=outstanding)
        return Response({"detail": "Password updated."})


from .serializers import ProfileUpdateSerializer


class ProfileUpdateView(generics.UpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ProfileUpdateSerializer
    http_method_names = ["patch", "options"]

    def get_object(self):
        return self.request.user


from rest_framework_simplejwt.views import TokenRefreshView
from .serializers import SessionRefreshSerializer


class SessionRefreshView(TokenRefreshView):
    serializer_class = SessionRefreshSerializer


from rest_framework.parsers import MultiPartParser, FormParser


class GaragePhotoView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [permissions.IsAuthenticated]

    def vehicle(self, request, pk):
        from django.shortcuts import get_object_or_404
        return get_object_or_404(GarageVehicle, pk=pk, customer=request.user)

    def get(self, request, pk):
        from django.http import HttpResponse, Http404
        vehicle = self.vehicle(request, pk)
        if not vehicle.photo_data:
            raise Http404
        response = HttpResponse(bytes(vehicle.photo_data), content_type="image/jpeg")
        response["Cache-Control"] = "private, no-store"
        response["X-Content-Type-Options"] = "nosniff"
        return response

    def post(self, request, pk):
        from .vehicle_photos import normalize_vehicle_photo
        vehicle = self.vehicle(request, pk)
        upload = request.FILES.get("photo")
        if not upload:
            return Response({"detail": "Choose a photo."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            data = normalize_vehicle_photo(upload)
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        vehicle.photo_data = data
        vehicle.photo_present = True
        # A private upload replaces any legacy external image.
        vehicle.photo_url = ""
        vehicle.save(update_fields=["photo_data", "photo_present", "photo_url"])
        return Response({"photo_present": True})

    def delete(self, request, pk):
        vehicle = self.vehicle(request, pk)
        vehicle.photo_data = None
        vehicle.photo_present = False
        vehicle.save(update_fields=["photo_data", "photo_present"])
        return Response(status=status.HTTP_204_NO_CONTENT)


class EmailVerificationConfirmView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "register"

    def post(self, request):
        from django.contrib.auth import get_user_model
        from django.db import transaction
        from django.utils import timezone
        from django.utils.encoding import force_str
        from django.utils.http import urlsafe_base64_decode
        from .email_verification import verification_tokens
        uid = request.data.get("uid", "")
        token = request.data.get("token", "")
        invalid = Response({"detail": "This verification link is invalid or expired."}, status=status.HTTP_400_BAD_REQUEST)
        if not isinstance(uid, str) or not isinstance(token, str) or len(uid) > 100 or len(token) > 200:
            return invalid
        try:
            pk = force_str(urlsafe_base64_decode(uid))
            with transaction.atomic():
                user = get_user_model().objects.select_for_update().filter(pk=pk).first()
                if not user or not user.email_verification_pending or user.is_active or not verification_tokens.check_token(user, token):
                    return invalid
                user.email_verification_pending = False
                user.email_verified_at = timezone.now()
                user.is_active = True
                user.save(update_fields=["email_verification_pending", "email_verified_at", "is_active"])
        except (ValueError, TypeError, OverflowError, UnicodeError):
            return invalid
        return Response({"detail": "Email verified. You can now sign in."})


class EmailVerificationResendView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "register"

    def post(self, request):
        from django.contrib.auth import get_user_model
        from django.conf import settings
        from .email_verification import send_verification_email
        email = serializers.EmailField().run_validation(request.data.get("email", "")).strip().lower()
        if settings.EMAIL_VERIFICATION_REQUIRED:
            user = get_user_model().objects.filter(email__iexact=email, email_verification_pending=True, is_active=False).first()
            if user:
                send_verification_email(user, request.data.get("next_path", "/account"))
        return Response({"detail": "If verification is pending for this address, a new link will be sent."})
