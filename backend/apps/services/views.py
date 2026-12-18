"""Public list of active workshop services."""

from rest_framework import generics, permissions

from .models import Service
from .serializers import ServiceSerializer


class ServiceListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = []  # Public reads also serve the shared storefront server.
    serializer_class = ServiceSerializer

    def get_queryset(self):
        queryset = Service.objects.filter(active=True)
        featured = self.request.query_params.get("featured")
        if featured not in (None, ""):
            is_featured = str(featured).strip().lower() in {"1", "true", "yes", "on"}
            queryset = queryset.filter(featured=is_featured)
        return queryset


from .models import FitmentRecord, InstallationProject, WarrantyRecord
from .serializers import FitmentSerializer, InstallationProjectSerializer, WarrantySerializer


class FitmentListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = []  # Public reads also serve the shared storefront server.
    serializer_class = FitmentSerializer

    def get_queryset(self):
        qs = FitmentRecord.objects.filter(published=True, verified=True).prefetch_related("equipment")
        for field in ("make", "model", "variant"):
            value = self.request.query_params.get(field)
            if value:
                qs = qs.filter(**{field + "__iexact": value})
        year = self.request.query_params.get("year")
        if year:
            if not year.isdigit() or len(year) > 4:
                return qs.none()
            qs = qs.filter(year=int(year))
        return qs


class InstallationProjectListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = []  # Public reads also serve the shared storefront server.
    serializer_class = InstallationProjectSerializer
    queryset = InstallationProject.objects.filter(published=True, image_permission_confirmed=True).prefetch_related("equipment")


class MyWarrantyListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = WarrantySerializer

    def get_queryset(self):
        return WarrantyRecord.objects.filter(customer=self.request.user).select_related("product")


from .models import SavedSystem, SavedComparison
from .models import SavedQuoteBrief
from .serializers import SavedSystemSerializer, SavedComparisonSerializer, SavedQuoteBriefSerializer


class MyQuoteBriefListView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SavedQuoteBriefSerializer

    def get_queryset(self):
        return SavedQuoteBrief.objects.filter(customer=self.request.user)

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)


class MyQuoteBriefDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SavedQuoteBriefSerializer

    def get_queryset(self):
        return SavedQuoteBrief.objects.filter(customer=self.request.user)


class MyComparisonListView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SavedComparisonSerializer

    def get_queryset(self):
        return SavedComparison.objects.filter(customer=self.request.user)

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)


class MyComparisonDetailView(generics.RetrieveDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SavedComparisonSerializer

    def get_queryset(self):
        return SavedComparison.objects.filter(customer=self.request.user)


class MySystemListView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SavedSystemSerializer

    def get_queryset(self):
        return SavedSystem.objects.filter(customer=self.request.user)

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)


class MySystemDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SavedSystemSerializer

    def get_queryset(self):
        return SavedSystem.objects.filter(customer=self.request.user)


from .models import ServiceRecord, CustomerNotification
from .serializers import ServiceRecordSerializer, NotificationSerializer


class MyServiceRecordView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ServiceRecordSerializer

    def get_queryset(self):
        return ServiceRecord.objects.filter(customer=self.request.user).select_related("vehicle")


def customer_notifications(user):
    from datetime import timedelta
    from django.utils import timezone
    today = timezone.localdate()
    horizon = today + timedelta(days=30)
    for record in WarrantyRecord.objects.filter(customer=user, expiry_date__gte=today, expiry_date__lte=horizon):
        CustomerNotification.objects.get_or_create(event_key=f"warranty:{record.pk}:{record.expiry_date}",
            defaults={"customer": user, "message": f"Warranty {record.reference} expires on {record.expiry_date}.", "destination": "/account/warranties"})
    for record in ServiceRecord.objects.filter(customer=user, next_inspection__gte=today, next_inspection__lte=horizon):
        CustomerNotification.objects.get_or_create(event_key=f"inspection:{record.pk}:{record.next_inspection}",
            defaults={"customer": user, "message": f"Workshop inspection recommended on {record.next_inspection}.", "destination": "/account/history"})
    return CustomerNotification.objects.filter(customer=user)


class MyNotificationView(generics.ListAPIView):
    def get_queryset(self):
        return customer_notifications(self.request.user)

    permission_classes = [permissions.IsAuthenticated]
    serializer_class = NotificationSerializer


class MyNotificationCountView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = NotificationSerializer

    def get(self, request):
        from rest_framework.response import Response
        return Response({"unread": customer_notifications(request.user).filter(read=False).count()})


class MyNotificationReadView(generics.UpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = NotificationSerializer

    def get_queryset(self):
        return CustomerNotification.objects.filter(customer=self.request.user)

    def update(self, request, *args, **kwargs):
        from rest_framework.response import Response
        obj = self.get_object()
        from collections.abc import Mapping
        from rest_framework.exceptions import ValidationError
        if not isinstance(request.data, Mapping):
            raise ValidationError("Expected a notification update object.")
        serializer = self.get_serializer(obj, data={"read": request.data.get("read", True)}, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


from .models import EquipmentPackage
from .serializers import EquipmentPackageSerializer


class EquipmentPackageListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = []
    serializer_class = EquipmentPackageSerializer
    queryset = EquipmentPackage.objects.filter(published=True).prefetch_related("equipment")


from .serializers import WarrantyDetailSerializer


class MyWarrantyDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = WarrantyDetailSerializer

    def get_queryset(self):
        return WarrantyRecord.objects.filter(customer=self.request.user).select_related("product", "vehicle")


class MySystemCalculationView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SavedSystemSerializer

    def post(self, request, pk):
        from django.db import transaction
        from django.shortcuts import get_object_or_404
        from rest_framework.response import Response
        from rest_framework.exceptions import ValidationError
        from .serializers import SavedCalculationSerializer

        serializer = SavedCalculationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            system = get_object_or_404(SavedSystem.objects.select_for_update(), pk=pk, customer=request.user)
            calculations = list(system.calculations or [])
            entry = dict(serializer.validated_data)
            if entry not in calculations:
                if len(calculations) >= 20:
                    raise ValidationError("This system already has 20 saved calculations.")
                calculations.append(entry)
                system.calculations = calculations
                system.save(update_fields=["calculations", "updated_at"])
        return Response({"calculations": calculations})
