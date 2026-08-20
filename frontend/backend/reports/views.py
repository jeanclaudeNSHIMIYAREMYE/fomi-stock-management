from io import BytesIO

from django.db.models import Sum
from django.http import HttpResponse
from django.utils import timezone
from openpyxl import Workbook
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from products.models import Product
from stock_entries.models import StockEntry
from stock_outputs.models import StockOutput


def _format(request):
    report_format = request.query_params.get("format", "json").lower()
    if report_format not in {"json", "xlsx", "pdf"}:
        return "json"
    return report_format


def _xlsx_response(title, headers, rows, filename):
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = title[:31]
    sheet.append(headers)
    for row in rows:
        sheet.append(row)
    for column in sheet.columns:
        letter = column[0].column_letter
        sheet.column_dimensions[letter].width = min(
            max(len(str(cell.value or "")) for cell in column) + 2, 35
        )
    buffer = BytesIO()
    workbook.save(buffer)
    response = HttpResponse(
        buffer.getvalue(),
        content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )
    response["Content-Disposition"] = f'attachment; filename="{filename}.xlsx"'
    return response


def _pdf_response(title, headers, rows, filename):
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    y = height - 45
    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawString(40, y, title)
    y -= 25
    pdf.setFont("Helvetica-Bold", 8)
    pdf.drawString(40, y, " | ".join(headers))
    y -= 16
    pdf.setFont("Helvetica", 8)
    for row in rows:
        if y < 45:
            pdf.showPage()
            y = height - 45
            pdf.setFont("Helvetica", 8)
        line = " | ".join(str(value if value is not None else "")[:28] for value in row)
        pdf.drawString(40, y, line[:150])
        y -= 13
    pdf.save()
    response = HttpResponse(buffer.getvalue(), content_type="application/pdf")
    response["Content-Disposition"] = f'attachment; filename="{filename}.pdf"'
    return response


class ReportTypesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({"results": [
            {"id": "stock", "name": "État du stock"},
            {"id": "movements", "name": "Mouvements de stock"},
        ]})


class StockReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        products = Product.objects.filter(is_active=True).select_related("category", "unit")
        items = [{
            "reference": product.reference,
            "name": product.name,
            "category": product.category.name if product.category else "",
            "unit": product.unit.symbol if product.unit else "",
            "quantity": product.stock_quantity,
            "unit_price": float(product.unit_price),
            "value": float(product.stock_quantity * product.unit_price),
            "status": "RUPTURE" if product.stock_quantity <= 0 else product.stock_status,
        } for product in products]
        headers = ["Référence", "Produit", "Catégorie", "Unité", "Quantité", "Prix", "Valeur", "Statut"]
        rows = [[item[key] for key in ("reference", "name", "category", "unit", "quantity", "unit_price", "value", "status")] for item in items]
        report_format = _format(request)
        if report_format == "xlsx":
            return _xlsx_response("État du stock", headers, rows, "rapport-stock")
        if report_format == "pdf":
            return _pdf_response("FOMI - État du stock", headers, rows, "rapport-stock")
        return Response({"generated_at": timezone.now(), "results": items})


class MovementReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")
        entries = StockEntry.objects.filter(is_active=True).select_related("product", "supplier")
        outputs = StockOutput.objects.filter(is_active=True).select_related("product", "department")
        if start_date:
            entries = entries.filter(entry_date__gte=start_date)
            outputs = outputs.filter(output_date__gte=start_date)
        if end_date:
            entries = entries.filter(entry_date__lte=end_date)
            outputs = outputs.filter(output_date__lte=end_date)
        items = ([{
            "date": entry.entry_date, "type": "Entrée", "reference": entry.reference,
            "product": entry.product.name, "quantity": entry.quantity,
            "partner": entry.supplier.name if entry.supplier else "",
        } for entry in entries] + [{
            "date": output.output_date, "type": "Sortie", "reference": output.reference,
            "product": output.product.name, "quantity": output.quantity,
            "partner": output.department.name if output.department else output.recipient_name or "",
        } for output in outputs])
        items.sort(key=lambda item: item["date"], reverse=True)
        headers = ["Date", "Type", "Référence", "Produit", "Quantité", "Fournisseur/Destinataire"]
        rows = [[item[key] for key in ("date", "type", "reference", "product", "quantity", "partner")] for item in items]
        report_format = _format(request)
        if report_format == "xlsx":
            return _xlsx_response("Mouvements", headers, rows, "rapport-mouvements")
        if report_format == "pdf":
            return _pdf_response("FOMI - Mouvements de stock", headers, rows, "rapport-mouvements")
        return Response({"generated_at": timezone.now(), "results": items})
