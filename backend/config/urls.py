# config/urls.py
from django.contrib import admin
from django.utils import timezone
from django.urls import include, path
from django.http import JsonResponse
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
)

# Fonction de health check
def health_check(request):
    return JsonResponse({
        'status': 'ok',
        'message': 'Server is running',
        'timestamp': str(timezone.now())
    })

urlpatterns = [
    # Administration
    path("admin/", admin.site.urls),

    # Health check
    path("api/health/", health_check, name="health"),

    # Authentification JWT
    path(
        "api/token/",
        TokenObtainPairView.as_view(),
        name="token_obtain_pair",
    ),
    path(
        "api/token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh",
    ),

    # Documentation API
    path(
        "api/schema/",
        SpectacularAPIView.as_view(),
        name="schema",
    ),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger",
    ),

    # Applications
    path("api/users/", include("users.urls")),
    path("api/departments/", include("departments.urls")),
    path("api/categories/", include("categories.urls")),
    path("api/units/", include("units.urls")),
    path("api/suppliers/", include("suppliers.urls")),
    path("api/products/", include("products.urls")),
    path("api/inventory/", include("inventory.urls")),
    path("api/stock-entries/", include("stock_entries.urls")),
    path("api/stock-outputs/", include("stock_outputs.urls")),
    path("api/notifications/", include("notifications.urls")),
    path("api/audits/", include("audits.urls")),
      path(
        "api/reports/",
        include("reports.urls"),
    ),
    path("api/dashboard/", include("dashboard.urls")),
]
