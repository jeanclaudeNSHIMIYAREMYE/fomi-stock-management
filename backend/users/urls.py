from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import MeAPIView, UserViewSet

router = DefaultRouter()
router.register(r"", UserViewSet, basename="users")

urlpatterns = [
    path("", include(router.urls)),
    path("auth/me/", MeAPIView.as_view(), name="auth-me"),
]