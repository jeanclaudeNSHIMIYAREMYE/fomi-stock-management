from django.urls import include, path

from rest_framework.routers import DefaultRouter

from .views import StockOutputViewSet


router = DefaultRouter()

router.register(
    r"",
    StockOutputViewSet,
    basename="stock-output",
)

urlpatterns = [
    path(
        "",
        include(router.urls),
    ),
]