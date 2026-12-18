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

from .views import MySystemListView, MySystemDetailView, MySystemCalculationView, MyComparisonListView, MyComparisonDetailView, MyQuoteBriefListView, MyQuoteBriefDetailView

urlpatterns += [
    path("me/systems/", MySystemListView.as_view(), name="my-systems"),
    path("me/systems/<int:pk>/calculations/", MySystemCalculationView.as_view(), name="my-system-calculations"),
    path("me/systems/<int:pk>/", MySystemDetailView.as_view(), name="my-system-detail"),
    path("me/comparisons/", MyComparisonListView.as_view(), name="my-comparisons"),
    path("me/comparisons/<int:pk>/", MyComparisonDetailView.as_view(), name="my-comparison-detail"),
    path("me/quote-briefs/", MyQuoteBriefListView.as_view()),
    path("me/quote-briefs/<int:pk>/", MyQuoteBriefDetailView.as_view()),
]

from apps.accounts.views import GarageListView, GarageDetailView, GaragePhotoView, FavoriteListView, FavoriteDetailView

urlpatterns += [
    path("me/garage/", GarageListView.as_view()),
    path("me/garage/<int:pk>/", GarageDetailView.as_view()),
    path("me/garage/<int:pk>/photo/", GaragePhotoView.as_view()),
    path("me/favorites/", FavoriteListView.as_view()),
    path("me/favorites/<int:pk>/", FavoriteDetailView.as_view()),
]

from .views import MyServiceRecordView, MyNotificationView, MyNotificationReadView, MyNotificationCountView

urlpatterns += [
    path("me/service-records/", MyServiceRecordView.as_view()),
    path("me/notifications/", MyNotificationView.as_view()),
    path("me/notifications/count/", MyNotificationCountView.as_view()),
    path("me/notifications/<int:pk>/", MyNotificationReadView.as_view()),
]

from .views import EquipmentPackageListView
urlpatterns += [path("equipment-packages/", EquipmentPackageListView.as_view())]


from .views import MyWarrantyDetailView

urlpatterns += [path("me/warranties/<int:pk>/", MyWarrantyDetailView.as_view(), name="my-warranty-detail")]
