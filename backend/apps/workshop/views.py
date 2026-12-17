from rest_framework import generics, permissions
from .models import VehicleFitment, WarrantyRecord
from .serializers import FitmentSerializer, WarrantySerializer


class FitmentListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = FitmentSerializer

    def get_queryset(self):
        params = self.request.query_params
        make, model, year = (params.get(k, "").strip() for k in ("make", "model", "year"))
        if not make or not model or not year.isdecimal() or len(year) > 4:
            return VehicleFitment.objects.none()
        return VehicleFitment.objects.filter(
            verified=True, product__active=True, make__iexact=make,
            model__iexact=model, year=int(year),
        ).select_related("product")


class MyWarrantyListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = WarrantySerializer

    def get_queryset(self):
        return WarrantyRecord.objects.filter(customer=self.request.user).select_related("product")
