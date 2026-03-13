from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Device
from .services.rule_engine import RuleEngine
from .services.analytics import AnomalyDetector

@receiver(post_save, sender=Device)
def evaluate_device_rules(sender, instance, created, **kwargs):
    """
    Evaluates rules and runs anomaly detection whenever a device is created or updated.
    """
    # 1. Evaluate Rule Engine triggers
    engine = RuleEngine()
    engine.evaluate_rules(instance)
    
    # 2. Evaluate for real-time anomalies using Gemini
    detector = AnomalyDetector()
    detector.evaluate(instance)
