from django.urls import path

from .views import DashboardView


urlpatterns = [
    path(
        "full_dashboard/",
        DashboardView.as_view(),
        name="full_dashboard"
    ),
]