from django.urls import include, path

from rest_framework.routers import DefaultRouter

from .views import StockEntryViewSet


router = DefaultRouter()

router.register(
    r"",
    StockEntryViewSet,
    basename="stock-entry",
)

urlpatterns = [
    path(
        "",
        include(router.urls),
    ),
]