from django.urls import path

from .views import (
    ReportTypesView,
    StockReportView,
    MovementReportView,
)


app_name = "reports"


urlpatterns = [

    path(
        "types/",
        ReportTypesView.as_view(),
        name="report-types",
    ),

    path(
        "stock/",
        StockReportView.as_view(),
        name="stock-report",
    ),

    path(
        "movements/",
        MovementReportView.as_view(),
        name="movement-report",
    ),

]