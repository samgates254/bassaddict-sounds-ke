"""Customer registration and profile serializers. No password output."""

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ObjectDoesNotExist
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import CustomerProfile, User, UserRole


class CustomerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerProfile
        fields = (
            "location",
            "vehicle_make",
            "vehicle_model",
            "vehicle_year",
            "notes",
        )
        read_only_fields = fields


class UserSerializer(serializers.ModelSerializer):
    profile = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "email",
            "first_name",
            "last_name",
            "phone",
            "role",
            "profile",
        )
        read_only_fields = fields

    def get_profile(self, user):
        try:
            profile = user.profile
        except ObjectDoesNotExist:
            profile, _created = CustomerProfile.objects.get_or_create(user=user)
        return CustomerProfileSerializer(profile).data


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    password_confirm = serializers.CharField(write_only=True, trim_whitespace=False)
    first_name = serializers.CharField(required=False, allow_blank=True, max_length=150)
    last_name = serializers.CharField(required=False, allow_blank=True, max_length=150)
    phone = serializers.CharField(required=False, allow_blank=True, max_length=20)
    next_path = serializers.CharField(required=False, max_length=1000, write_only=True)

    def validate_email(self, value):
        email = User.objects.normalize_email(value).strip().lower()
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return email

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError(
                {"password_confirm": "Passwords do not match."}
            )
        validate_password(attrs["password"])
        return attrs

    def create(self, validated_data):
        validated_data.pop("next_path", None)
        validated_data.pop("password_confirm")
        password = validated_data.pop("password")
        email = validated_data.pop("email")

        from django.conf import settings
        pending = settings.EMAIL_VERIFICATION_REQUIRED
        return User.objects.create_user(
            email=email,
            password=password,
            role=UserRole.CUSTOMER,
            is_staff=False,
            is_superuser=False,
            is_active=not pending,
            email_verification_pending=pending,
            **validated_data,
        )


class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Login with the email stored on the custom user."""

    def validate(self, attrs):
        email = attrs.get(self.username_field)
        if isinstance(email, str):
            attrs[self.username_field] = User.objects.normalize_email(email).strip().lower()
        return super().validate(attrs)


from .models import GarageVehicle, FavoriteProduct
from apps.catalog.models import Product


class GarageVehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = GarageVehicle
        exclude = ("customer", "photo_data")
        read_only_fields = ("id", "photo_present")

    def validate_year(self, year):
        from django.utils import timezone
        if not 1900 <= year <= timezone.now().year + 1:
            raise serializers.ValidationError("Enter a valid vehicle year.")
        return year

    def create(self, validated_data):
        from django.db import transaction
        with transaction.atomic():
            if validated_data.get("primary"):
                GarageVehicle.objects.filter(customer=validated_data["customer"], primary=True).update(primary=False)
            return super().create(validated_data)

    def update(self, instance, validated_data):
        from django.db import transaction
        with transaction.atomic():
            if validated_data.get("primary"):
                GarageVehicle.objects.filter(customer=instance.customer, primary=True).exclude(pk=instance.pk).update(primary=False)
            return super().update(instance, validated_data)


class FavoriteProductSerializer(serializers.ModelSerializer):
    product = serializers.SlugRelatedField(slug_field="slug", queryset=Product.objects.filter(active=True))

    class Meta:
        model = FavoriteProduct
        fields = ("id", "product", "created_at")
        read_only_fields = ("id", "created_at")


class ProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("first_name", "last_name", "phone")
        extra_kwargs = {name: {"required": False, "allow_blank": True} for name in fields}


from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.settings import api_settings
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.utils import get_md5_hash_password


class SessionRefreshSerializer(TokenRefreshSerializer):
    def validate(self, attrs):
        token = RefreshToken(attrs["refresh"])
        user_id = token.get(api_settings.USER_ID_CLAIM)
        user = User.objects.filter(**{api_settings.USER_ID_FIELD: user_id}, is_active=True).first() if user_id else None
        if not user or token.get(api_settings.REVOKE_TOKEN_CLAIM) != get_md5_hash_password(user.password):
            raise AuthenticationFailed("This session has expired. Sign in again.")
        return super().validate(attrs)
