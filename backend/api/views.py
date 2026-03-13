import logging

from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    AnalyticsPrediction,
    Climate,
    ClimateDevice,
    Device,
    DeviceCommandLog,
    GuestAccess,
    Notification,
    Rule,
    SecurityAnalysisResult,
    SecurityEvent,
    Settings,
)
from .serializers import (
    AnalyticsPredictionSerializer,
    ClimateDeviceSerializer,
    ClimateSerializer,
    DeviceCommandLogSerializer,
    DeviceSerializer,
    GuestAccessSerializer,
    NotificationSerializer,
    RuleSerializer,
    SecurityAnalysisResultSerializer,
    SecurityEventSerializer,
    SettingsSerializer,
)
from .services.ai_home_assistant import AIHomeAssistant
from .services.analytics import AnalyticsService
from .services.climate import ClimateOptimizer
from .services.nlp_control import NLPControlService
from .services.notifications import NotificationIntelligence
from .services.rule_engine import RuleEngine
from .services.security import GuestAccessManager, SecurityMonitor

logger = logging.getLogger(__name__)


class DeviceViewSet(viewsets.ModelViewSet):
    queryset = Device.objects.all()
    serializer_class = DeviceSerializer


class RuleViewSet(viewsets.ModelViewSet):
    queryset = Rule.objects.all()
    serializer_class = RuleSerializer
    engine = RuleEngine()

    @action(detail=False, methods=["post"])
    def suggest(self, request):
        """Uses Gemini to suggest rules based on current devices."""
        devices = list(Device.objects.values("id", "name", "type", "status", "value"))
        try:
            suggestions = self.engine.suggest_rules(devices)
            return Response(suggestions, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=["post"])
    def parse(self, request):
        """Uses Gemini to parse a natural language command into JSON rule data."""
        command = request.data.get("command")
        if not command:
            return Response(
                {"error": "No 'command' provided."}, status=status.HTTP_400_BAD_REQUEST
            )

        try:
            parsed_rule = self.engine.parse_natural_language_rule(command)
            return Response(parsed_rule, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class AnalyticsPredictionViewSet(viewsets.ModelViewSet):
    queryset = AnalyticsPrediction.objects.all()
    serializer_class = AnalyticsPredictionSerializer
    service = AnalyticsService()

    @action(detail=False, methods=["post"])
    def predict(self, request):
        """Uses Gemini to generate predictive metrics for a specific device."""
        device_id = request.data.get("device_id")
        if not device_id:
            return Response(
                {"error": "No 'device_id' provided."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            device = Device.objects.get(id=device_id)
            predictions = self.service.run_and_store_predictions(device)
            return Response(predictions, status=status.HTTP_200_OK)
        except Device.DoesNotExist:
            return Response(
                {"error": "Device not found."}, status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class SecurityEventViewSet(viewsets.ModelViewSet):
    queryset = SecurityEvent.objects.all()
    serializer_class = SecurityEventSerializer
    monitor = SecurityMonitor()

    @action(detail=False, methods=["post"])
    def analyze(self, request):
        """Receives a batch of events and runs them through the Gemini Security Monitor."""
        events_data = request.data.get("events", [])
        if not events_data:
            return Response(
                {"error": "No events provided in 'events' array."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            analysis_result = self.monitor.analyze_events(events_data)
            return Response(analysis_result, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class GuestAccessViewSet(viewsets.ModelViewSet):
    queryset = GuestAccess.objects.all()
    serializer_class = GuestAccessSerializer
    manager = GuestAccessManager()

    @action(detail=True, methods=["post"])
    def generate_rules(self, request, pk=None):
        """Generates dynamic access rules for a specific guest using Gemini."""
        try:
            guest = self.get_object()
            rules = self.manager.generate_access_rules(guest)
            return Response({"auto_generated_rules": rules}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class SecurityAnalysisResultViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = SecurityAnalysisResult.objects.all()
    serializer_class = SecurityAnalysisResultSerializer


class ClimateDeviceViewSet(viewsets.ModelViewSet):
    queryset = ClimateDevice.objects.all()
    serializer_class = ClimateDeviceSerializer
    optimizer = ClimateOptimizer()

    @action(detail=False, methods=["post"])
    def scenes(self, request):
        """Generates dynamic scenes (Morning, Work, Sleep, Away) using Gemini."""
        devices = list(
            ClimateDevice.objects.values(
                "id", "name", "device_type", "status", "target_temperature"
            )
        )
        try:
            scenes = self.optimizer.generate_scenes(devices)
            return Response(scenes, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class ClimateViewSet(viewsets.ModelViewSet):
    queryset = Climate.objects.all()
    serializer_class = ClimateSerializer
    optimizer = ClimateOptimizer()

    @action(detail=False, methods=["post"])
    def optimize(self, request):
        """Generates an optimal 24H HVAC schedule via Gemini."""
        try:
            # For demonstration, pulling the latest readings and user preferences
            current_climate = list(Climate.objects.order_by("-timestamp").values()[:3])
            prefs, _ = Settings.objects.get_or_create(user_id=1)
            pref_data = {
                "preferred_temperature": prefs.preferred_temperature,
                "preferred_humidity": prefs.preferred_humidity,
                "wake_time": str(prefs.wake_time),
                "sleep_time": str(prefs.sleep_time),
            }
            # Hardcoded demo weather
            weather = {"condition": "Sunny", "high_temp": 32.0, "low_temp": 20.0}

            schedule = self.optimizer.generate_optimization_schedule(
                current_climate, pref_data, weather
            )
            return Response(schedule, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class SettingsViewSet(viewsets.ModelViewSet):
    queryset = Settings.objects.all()
    serializer_class = SettingsSerializer


class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all().order_by("-created_at")
    serializer_class = NotificationSerializer

    @action(detail=False, methods=["post"])
    def process(self, request):
        events = request.data.get("events", [])
        service = NotificationIntelligence()
        notifications = service.process_events(events)
        serializer = self.get_serializer(notifications, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def summary(self, request):
        service = NotificationIntelligence()
        summary_text = service.generate_daily_digest()
        return Response({"summary": summary_text})


class DeviceCommandLogViewSet(viewsets.ReadOnlyModelViewSet):
    """Read-only viewset to view history of executed NLP commands."""

    queryset = DeviceCommandLog.objects.all().order_by("-timestamp")
    serializer_class = DeviceCommandLogSerializer


class NaturalLanguageControlView(APIView):
    """
    Endpoint for executing smart home actions via natural language text prompts.
    Provides context-aware conversational parsing using Gemini.
    """

    def post(self, request):
        command = request.data.get("command")
        session_id = request.data.get("session_id", "default-session")

        if not command:
            return Response(
                {"error": "No 'command' field provided in JSON payload."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        service = NLPControlService()
        try:
            result = service.process_command(session_id=session_id, command=command)
            return Response(result, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class AIHomeAssistantView(APIView):
    """
    AI Home Assistant Controller - Full IoT Hub Integration
    Handles natural language commands for all system pages with case-insensitive,
    fuzzy-matching device recognition.
    """

    def post(self, request):
        command = request.data.get("command")
        user_id = request.data.get("user_id", 1)
        session_id = request.data.get("session_id", "default")

        if not command:
            return Response(
                {"error": "No 'command' field provided.", "success": False},
                status=status.HTTP_400_BAD_REQUEST,
            )

        assistant = AIHomeAssistant()
        try:
            result = assistant.process_command(command, user_id, session_id)
            return Response(result, status=status.HTTP_200_OK)
        except Exception as e:
            logger.error(f"AI Assistant error: {e}")
            return Response(
                {
                    "error": str(e),
                    "success": False,
                    "message": "AI assistant encountered an error",
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    def get(self, request):
        """Get AI assistant status and available commands."""
        assistant = AIHomeAssistant()
        devices = assistant.get_all_devices()

        return Response(
            {
                "status": "online",
                "available_devices": len(devices),
                "devices": devices,
                "supported_actions": [
                    "turn on/off [device]",
                    "lock/unlock [door]",
                    "set temperature to [value]",
                    "increase/decrease temperature",
                    "dim/brighten [light]",
                    "show [camera]",
                    "add/remove [device]",
                    "show device status",
                    "show security events",
                ],
            },
            status=status.HTTP_200_OK,
        )


@api_view(["GET"])
def api_status(request):
    return Response({"status": "ok", "message": "IoT Dashboard API is running."})
