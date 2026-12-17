from django.urls import path
from .views import FitmentListView, MyWarrantyListView

urlpatterns = [
    path("fitments/", FitmentListView.as_view(), name="vehicle-fitments"),
    path("me/warranties/", MyWarrantyListView.as_view(), name="my-warranties"),
]
