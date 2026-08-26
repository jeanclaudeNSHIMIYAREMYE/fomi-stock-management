from io import BytesIO
from decimal import Decimal
from datetime import datetime

from django.http import HttpResponse
from django.utils import timezone

from openpyxl import Workbook
from openpyxl.styles import Font, Alignment
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import (
    SimpleDocTemplate,
    Table,
    TableStyle,
    Paragraph,
    Spacer,
)

from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from products.models import Product
from stock_entries.models import StockEntry
from stock_outputs.models import StockOutput


# ============================================================
# UTILITAIRES
# ============================================================

def _get_format(request):
    """
    Récupère le format demandé.

    Formats supportés :
        json
        pdf
        xlsx
    """

    report_format = request.query_params.get(
        "format",
        "json",
    ).lower()

    if report_format not in {
        "json",
        "pdf",
        "xlsx",
    }:
        return "json"

    return report_format


def _parse_date(value):
    """
    Convertit une date YYYY-MM-DD en objet date.
    """

    if not value:
        return None

    try:
        return datetime.strptime(
            value,
            "%Y-%m-%d",
        ).date()

    except ValueError:
        return None


def _safe_decimal(value):
    """
    Convertit proprement une valeur en Decimal.
    """

    if value is None:
        return Decimal("0")

    if isinstance(value, Decimal):
        return value

    try:
        return Decimal(str(value))

    except Exception:
        return Decimal("0")


# ============================================================
# EXPORT EXCEL
# ============================================================

def _xlsx_response(
    title,
    headers,
    rows,
    filename,
):
    """
    Génère un fichier Excel.
    """

    workbook = Workbook()

    worksheet = workbook.active

    worksheet.title = title[:31]

    # --------------------------------------------------------
    # En-têtes
    # --------------------------------------------------------

    worksheet.append(headers)

    for cell in worksheet[1]:
        cell.font = Font(
            bold=True,
        )

        cell.alignment = Alignment(
            horizontal="center",
        )

    # --------------------------------------------------------
    # Données
    # --------------------------------------------------------

    for row in rows:
        worksheet.append(row)

    # --------------------------------------------------------
    # Largeur automatique
    # --------------------------------------------------------

    for column in worksheet.columns:

        max_length = 0

        column_letter = column[0].column_letter

        for cell in column:

            value = (
                ""
                if cell.value is None
                else str(cell.value)
            )

            max_length = max(
                max_length,
                len(value),
            )

        worksheet.column_dimensions[
            column_letter
        ].width = min(
            max(max_length + 2, 10),
            40,
        )

    # Première ligne bloquée
    worksheet.freeze_panes = "A2"

    # --------------------------------------------------------
    # Création du fichier
    # --------------------------------------------------------

    buffer = BytesIO()

    workbook.save(buffer)

    buffer.seek(0)

    response = HttpResponse(
        buffer.getvalue(),
        content_type=(
            "application/vnd.openxmlformats-officedocument."
            "spreadsheetml.sheet"
        ),
    )

    response["Content-Disposition"] = (
        f'attachment; filename="{filename}.xlsx"'
    )

    return response


# ============================================================
# EXPORT PDF
# ============================================================

def _pdf_response(
    title,
    headers,
    rows,
    filename,
):
    """
    Génère un fichier PDF avec un tableau.
    """

    buffer = BytesIO()

    document = SimpleDocTemplate(
        buffer,
        pagesize=landscape(A4),
        rightMargin=25,
        leftMargin=25,
        topMargin=25,
        bottomMargin=25,
    )

    styles = getSampleStyleSheet()

    elements = []

    # --------------------------------------------------------
    # Titre
    # --------------------------------------------------------

    title_style = styles["Title"]

    elements.append(
        Paragraph(
            title,
            title_style,
        )
    )

    elements.append(
        Spacer(1, 10)
    )

    # --------------------------------------------------------
    # Date de génération
    # --------------------------------------------------------

    generated_at = timezone.localtime().strftime(
        "%d/%m/%Y %H:%M"
    )

    elements.append(
        Paragraph(
            f"Généré le : {generated_at}",
            styles["Normal"],
        )
    )

    elements.append(
        Spacer(1, 15)
    )

    # --------------------------------------------------------
    # Conversion des données
    # --------------------------------------------------------

    table_data = [
        [
            Paragraph(
                str(header),
                styles["Normal"],
            )
            for header in headers
        ]
    ]

    for row in rows:

        table_data.append(
            [
                Paragraph(
                    str(
                        value
                        if value is not None
                        else ""
                    ),
                    styles["Normal"],
                )
                for value in row
            ]
        )

    # --------------------------------------------------------
    # Tableau
    # --------------------------------------------------------

    table = Table(
        table_data,
        repeatRows=1,
    )

    table.setStyle(
        TableStyle(
            [
                (
                    "BACKGROUND",
                    (0, 0),
                    (-1, 0),
                    colors.HexColor("#e2e8f0"),
                ),
                (
                    "TEXTCOLOR",
                    (0, 0),
                    (-1, 0),
                    colors.HexColor("#1e293b"),
                ),
                (
                    "FONTNAME",
                    (0, 0),
                    (-1, 0),
                    "Helvetica-Bold",
                ),
                (
                    "FONTSIZE",
                    (0, 0),
                    (-1, -1),
                    7,
                ),
                (
                    "GRID",
                    (0, 0),
                    (-1, -1),
                    0.5,
                    colors.HexColor("#cbd5e1"),
                ),
                (
                    "VALIGN",
                    (0, 0),
                    (-1, -1),
                    "MIDDLE",
                ),
                (
                    "LEFTPADDING",
                    (0, 0),
                    (-1, -1),
                    5,
                ),
                (
                    "RIGHTPADDING",
                    (0, 0),
                    (-1, -1),
                    5,
                ),
                (
                    "TOPPADDING",
                    (0, 0),
                    (-1, -1),
                    5,
                ),
                (
                    "BOTTOMPADDING",
                    (0, 0),
                    (-1, -1),
                    5,
                ),
            ]
        )
    )

    elements.append(table)

    # --------------------------------------------------------
    # Génération
    # --------------------------------------------------------

    document.build(elements)

    buffer.seek(0)

    response = HttpResponse(
        buffer.getvalue(),
        content_type="application/pdf",
    )

    response["Content-Disposition"] = (
        f'attachment; filename="{filename}.pdf"'
    )

    return response


# ============================================================
# TYPES DE RAPPORTS
# ============================================================

class ReportTypesView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    def get(self, request):

        return Response(
            {
                "results": [
                    {
                        "id": "stock",
                        "name": "État du stock",
                    },
                    {
                        "id": "movements",
                        "name": "Mouvements de stock",
                    },
                ]
            }
        )


# ============================================================
# RAPPORT ÉTAT DU STOCK
# ============================================================

class StockReportView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    def get(self, request):

        try:

            products = (
                Product.objects
                .filter(is_active=True)
                .select_related(
                    "category",
                    "unit",
                )
            )

            items = []

            for product in products:

                # ------------------------------------------------
                # Quantité
                # ------------------------------------------------

                quantity = getattr(
                    product,
                    "stock_quantity",
                    0,
                )

                if quantity is None:
                    quantity = 0

                # ------------------------------------------------
                # Prix
                # ------------------------------------------------

                unit_price = _safe_decimal(
                    getattr(
                        product,
                        "unit_price",
                        0,
                    )
                )

                # ------------------------------------------------
                # Valeur
                # ------------------------------------------------

                quantity_decimal = _safe_decimal(
                    quantity
                )

                value = (
                    quantity_decimal
                    * unit_price
                )

                # ------------------------------------------------
                # Statut
                # ------------------------------------------------

                if quantity_decimal <= 0:

                    status = "RUPTURE"

                else:

                    status = getattr(
                        product,
                        "stock_status",
                        "NORMAL",
                    )

                # ------------------------------------------------
                # Catégorie
                # ------------------------------------------------

                category = getattr(
                    product,
                    "category",
                    None,
                )

                category_name = (
                    category.name
                    if category
                    else ""
                )

                # ------------------------------------------------
                # Unité
                # ------------------------------------------------

                unit = getattr(
                    product,
                    "unit",
                    None,
                )

                unit_name = ""

                if unit:

                    unit_name = getattr(
                        unit,
                        "symbol",
                        None,
                    ) or getattr(
                        unit,
                        "name",
                        "",
                    )

                # ------------------------------------------------
                # Données
                # ------------------------------------------------

                items.append(
                    {
                        "reference": getattr(
                            product,
                            "reference",
                            "",
                        ),

                        "name": getattr(
                            product,
                            "name",
                            "",
                        ),

                        "category": category_name,

                        "unit": unit_name,

                        "quantity": quantity,

                        "unit_price": float(
                            unit_price
                        ),

                        "value": float(
                            value
                        ),

                        "status": status,
                    }
                )

            # ====================================================
            # HEADERS
            # ====================================================

            headers = [
                "Référence",
                "Produit",
                "Catégorie",
                "Unité",
                "Quantité",
                "Prix unitaire",
                "Valeur",
                "Statut",
            ]

            # ====================================================
            # ROWS
            # ====================================================

            rows = [
                [
                    item["reference"],
                    item["name"],
                    item["category"],
                    item["unit"],
                    item["quantity"],
                    item["unit_price"],
                    item["value"],
                    item["status"],
                ]
                for item in items
            ]

            report_format = _get_format(
                request
            )

            # ====================================================
            # EXCEL
            # ====================================================

            if report_format == "xlsx":

                return _xlsx_response(
                    "État du stock",
                    headers,
                    rows,
                    "rapport-stock",
                )

            # ====================================================
            # PDF
            # ====================================================

            if report_format == "pdf":

                return _pdf_response(
                    "FOMI - État du stock",
                    headers,
                    rows,
                    "rapport-stock",
                )

            # ====================================================
            # JSON
            # ====================================================

            return Response(
                {
                    "generated_at": timezone.now(),
                    "count": len(items),
                    "results": items,
                }
            )

        except Exception as error:

            return Response(
                {
                    "detail": (
                        "Erreur lors de la génération "
                        "du rapport de stock."
                    ),
                    "error": str(error),
                },
                status=500,
            )


# ============================================================
# RAPPORT MOUVEMENTS
# ============================================================

class MovementReportView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    def get(self, request):

        try:

            # ==================================================
            # DATES
            # ==================================================

            start_date_string = (
                request.query_params.get(
                    "start_date"
                )
            )

            end_date_string = (
                request.query_params.get(
                    "end_date"
                )
            )

            start_date = _parse_date(
                start_date_string
            )

            end_date = _parse_date(
                end_date_string
            )

            # --------------------------------------------------
            # Validation
            # --------------------------------------------------

            if (
                start_date_string
                and start_date is None
            ):

                return Response(
                    {
                        "detail": (
                            "La date de début doit "
                            "être au format YYYY-MM-DD."
                        )
                    },
                    status=400,
                )

            if (
                end_date_string
                and end_date is None
            ):

                return Response(
                    {
                        "detail": (
                            "La date de fin doit "
                            "être au format YYYY-MM-DD."
                        )
                    },
                    status=400,
                )

            if (
                start_date
                and end_date
                and start_date > end_date
            ):

                return Response(
                    {
                        "detail": (
                            "La date de début ne peut "
                            "pas être supérieure à "
                            "la date de fin."
                        )
                    },
                    status=400,
                )

            # ==================================================
            # ENTRÉES
            # ==================================================

            entries = (
                StockEntry.objects
                .filter(is_active=True)
                .select_related(
                    "product",
                    "supplier",
                )
            )

            # ==================================================
            # SORTIES
            # ==================================================

            outputs = (
                StockOutput.objects
                .filter(is_active=True)
                .select_related(
                    "product",
                    "department",
                )
            )

            # ==================================================
            # FILTRE DATES
            # ==================================================

            if start_date:

                entries = entries.filter(
                    entry_date__gte=start_date
                )

                outputs = outputs.filter(
                    output_date__gte=start_date
                )

            if end_date:

                entries = entries.filter(
                    entry_date__lte=end_date
                )

                outputs = outputs.filter(
                    output_date__lte=end_date
                )

            # ==================================================
            # ITEMS
            # ==================================================

            items = []

            # ==================================================
            # ENTRÉES
            # ==================================================

            for entry in entries:

                product = getattr(
                    entry,
                    "product",
                    None,
                )

                supplier = getattr(
                    entry,
                    "supplier",
                    None,
                )

                items.append(
                    {
                        "date": getattr(
                            entry,
                            "entry_date",
                            None,
                        ),

                        "type": "Entrée",

                        "reference": getattr(
                            entry,
                            "reference",
                            "",
                        ),

                        "product": (
                            product.name
                            if product
                            else ""
                        ),

                        "quantity": getattr(
                            entry,
                            "quantity",
                            0,
                        ),

                        "partner": (
                            supplier.name
                            if supplier
                            else ""
                        ),
                    }
                )

            # ==================================================
            # SORTIES
            # ==================================================

            for output in outputs:

                product = getattr(
                    output,
                    "product",
                    None,
                )

                department = getattr(
                    output,
                    "department",
                    None,
                )

                recipient_name = getattr(
                    output,
                    "recipient_name",
                    "",
                )

                if department:

                    partner = department.name

                else:

                    partner = (
                        recipient_name
                        or ""
                    )

                items.append(
                    {
                        "date": getattr(
                            output,
                            "output_date",
                            None,
                        ),

                        "type": "Sortie",

                        "reference": getattr(
                            output,
                            "reference",
                            "",
                        ),

                        "product": (
                            product.name
                            if product
                            else ""
                        ),

                        "quantity": getattr(
                            output,
                            "quantity",
                            0,
                        ),

                        "partner": partner,
                    }
                )

            # ==================================================
            # TRI PAR DATE
            # ==================================================

            items.sort(
                key=lambda item: (
                    item["date"]
                    or datetime.min.date()
                ),
                reverse=True,
            )

            # ==================================================
            # HEADERS
            # ==================================================

            headers = [
                "Date",
                "Type",
                "Référence",
                "Produit",
                "Quantité",
                "Fournisseur/Destinataire",
            ]

            # ==================================================
            # ROWS
            # ==================================================

            rows = []

            for item in items:

                date_value = item["date"]

                if date_value:

                    date_value = (
                        date_value.strftime(
                            "%d/%m/%Y"
                        )
                    )

                rows.append(
                    [
                        date_value or "",
                        item["type"],
                        item["reference"],
                        item["product"],
                        item["quantity"],
                        item["partner"],
                    ]
                )

            # ==================================================
            # FORMAT
            # ==================================================

            report_format = _get_format(
                request
            )

            # ==================================================
            # EXCEL
            # ==================================================

            if report_format == "xlsx":

                return _xlsx_response(
                    "Mouvements",
                    headers,
                    rows,
                    "rapport-mouvements",
                )

            # ==================================================
            # PDF
            # ==================================================

            if report_format == "pdf":

                return _pdf_response(
                    "FOMI - Mouvements de stock",
                    headers,
                    rows,
                    "rapport-mouvements",
                )

            # ==================================================
            # JSON
            # ==================================================

            return Response(
                {
                    "generated_at": timezone.now(),
                    "count": len(items),
                    "start_date": start_date,
                    "end_date": end_date,
                    "results": items,
                }
            )

        except Exception as error:

            return Response(
                {
                    "detail": (
                        "Erreur lors de la génération "
                        "du rapport des mouvements."
                    ),
                    "error": str(error),
                },
                status=500,
            )