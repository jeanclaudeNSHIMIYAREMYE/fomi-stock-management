from rest_framework import serializers


class DashboardSummarySerializer(serializers.Serializer):
    total_products = serializers.IntegerField()
    low_stock_count = serializers.IntegerField()
    total_stock_value = serializers.FloatField()
    total_entries_30d = serializers.IntegerField()
    total_outputs_30d = serializers.IntegerField()
    total_users = serializers.IntegerField()
    active_users_7d = serializers.IntegerField()
    unread_notifications = serializers.IntegerField()


class StockStatusSerializer(serializers.Serializer):
    status = serializers.DictField()
    details = serializers.DictField()
    total_quantity = serializers.IntegerField()
    total_value = serializers.FloatField()


class MovementTrendsSerializer(serializers.Serializer):
    daily_movements = serializers.ListField()
    top_entries = serializers.ListField()
    top_outputs = serializers.ListField()


class DepartmentStatsSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    total_outputs = serializers.IntegerField()
    total_quantity = serializers.IntegerField()
    last_output = serializers.DateField(
        allow_null=True,
        required=False
    )


class SupplierStatsSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    total_entries = serializers.IntegerField()
    total_quantity = serializers.IntegerField()
    total_value = serializers.FloatField()
    last_entry = serializers.DateField(
        allow_null=True,
        required=False
    )


class RecentActivitySerializer(serializers.Serializer):
    id = serializers.IntegerField()
    action = serializers.CharField()
    user = serializers.CharField()
    description = serializers.CharField()
    created_at = serializers.DateTimeField()
    type = serializers.CharField()


class QuickActionSerializer(serializers.Serializer):
    id = serializers.CharField()
    label = serializers.CharField()
    icon = serializers.CharField()
    url = serializers.CharField()


class AlertSerializer(serializers.Serializer):
    type = serializers.ChoiceField(
        choices=[
            "danger",
            "warning",
            "info",
            "success",
        ]
    )
    message = serializers.CharField()
    icon = serializers.CharField()


class FullDashboardSerializer(serializers.Serializer):
    summary = DashboardSummarySerializer()
    stock_status = StockStatusSerializer()
    movement_trends = MovementTrendsSerializer()
    department_stats = DepartmentStatsSerializer(many=True)
    supplier_stats = SupplierStatsSerializer(many=True)
    recent_activities = RecentActivitySerializer(many=True)
    quick_actions = QuickActionSerializer(many=True)
    alerts = AlertSerializer(many=True)