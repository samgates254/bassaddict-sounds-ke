"""Service routes. Mounted at /api/v1/."""

from django.urls import path

from .views import ServiceListView

urlpatterns = [
    path("services/", ServiceListView.as_view(), name="service-list"),
]

from .views import FitmentListView, InstallationProjectListView, MyWarrantyListView

urlpatterns += [
    path("fitments/", FitmentListView.as_view(), name="fitment-list"),
    path("installations/", InstallationProjectListView.as_view(), name="installation-project-list"),
    path("me/warranties/", MyWarrantyListView.as_view(), name="my-warranties"),
]

from .views import MySystemListView, MySystemDetailView

urlpatterns += [
    path("me/systems/", MySystemListView.as_view(), name="my-systems"),
    path("me/systems/<int:pk>/", MySystemDetailView.as_view(), name="my-system-detail"),
]
