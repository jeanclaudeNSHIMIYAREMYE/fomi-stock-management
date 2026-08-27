from django.urls import (
    include,
    path,
)

from rest_framework.routers import (
    DefaultRouter,
)

from .views import (
    InventoryViewSet,
)


# =====================================================
# ROUTER
# =====================================================

router = DefaultRouter()

router.register(
    r"",
    InventoryViewSet,
    basename="inventory",
)


# =====================================================
# URL PATTERNS
# =====================================================

urlpatterns = [
    path(
        "",
        include(router.urls),
    ),
]