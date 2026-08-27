from django.urls import include, path

from rest_framework.routers import DefaultRouter

from .views import (
    NotificationViewSet,
    NotificationPreferenceView,
)


# ============================================================
# ROUTER
# ============================================================

router = DefaultRouter()

router.register(
    r"",
    NotificationViewSet,
    basename="notification",
)


# ============================================================
# URLS
# ============================================================

urlpatterns = [

    # --------------------------------------------------------
    # Préférences de notifications
    # --------------------------------------------------------
    path(
        "preferences/",
        NotificationPreferenceView.as_view(),
        name="notification-preferences",
    ),

    # --------------------------------------------------------
    # Notifications
    # --------------------------------------------------------
    path(
        "",
        include(router.urls),
    ),
]