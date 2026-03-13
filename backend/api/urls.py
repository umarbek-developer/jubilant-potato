from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"devices", views.DeviceViewSet)
router.register(r"rules", views.RuleViewSet)
router.register(r"analytics", views.AnalyticsPredictionViewSet)
router.register(r"security/events", views.SecurityEventViewSet)
router.register(r"security/guests", views.GuestAccessViewSet)
router.register(r"security/analysis", views.SecurityAnalysisResultViewSet)
router.register(r"climate/devices", views.ClimateDeviceViewSet)
router.register(r"climate/readings", views.ClimateViewSet)
router.register(r"climate/settings", views.SettingsViewSet)
router.register(r"control/logs", views.DeviceCommandLogViewSet)
router.register(r"notifications", views.NotificationViewSet)

urlpatterns = [
    path("", include(router.urls)),
    path("status/", views.api_status, name="api-status"),
    path(
        "control/natural/",
        views.NaturalLanguageControlView.as_view(),
        name="nlp-control",
    ),
    path("ai/assistant/", views.AIHomeAssistantView.as_view(), name="ai-assistant"),
]
