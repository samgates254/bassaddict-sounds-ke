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


from .models import SavedSystem
from .serializers import SavedSystemSerializer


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
