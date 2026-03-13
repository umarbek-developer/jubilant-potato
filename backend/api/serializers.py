from rest_framework import serializers
from .models import Device, Rule, AnalyticsPrediction, SecurityEvent, GuestAccess, SecurityAnalysisResult, ClimateDevice, Climate, Settings, DeviceCommandLog, ConversationHistory, Notification

class DeviceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Device
        fields = '__all__'

class RuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Rule
        fields = '__all__'

class AnalyticsPredictionSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnalyticsPrediction
        fields = '__all__'

class SecurityEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = SecurityEvent
        fields = '__all__'

class GuestAccessSerializer(serializers.ModelSerializer):
    class Meta:
        model = GuestAccess
        fields = '__all__'

class SecurityAnalysisResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = SecurityAnalysisResult
        fields = '__all__'

class ClimateDeviceSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClimateDevice
        fields = '__all__'

class ClimateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Climate
        fields = '__all__'

class SettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Settings
        fields = '__all__'

class DeviceCommandLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeviceCommandLog
        fields = '__all__'

class ConversationHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ConversationHistory
        fields = '__all__'

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = '__all__'
