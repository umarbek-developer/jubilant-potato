from celery import shared_task
from django.utils import timezone
from datetime import timedelta
from .models import SecurityEvent, Climate
from .services.security import SecurityMonitor
from .services.climate import ClimateOptimizer

@shared_task
def analyze_security_events_task():
    """
    Periodic task to fetch recent security events and run threat analysis via Gemini.
    """
    # Fetch events from the last 15 minutes
    time_threshold = timezone.now() - timedelta(minutes=15)
    recent_events = SecurityEvent.objects.filter(timestamp__gte=time_threshold)
    
    if not recent_events.exists():
        print("[SecurityTask] No recent events to analyze.")
        return "No events"

    events_data = [
        {
            "id": event.id,
            "timestamp": str(event.timestamp),
            "source": event.source,
            "event_type": event.event_type,
            "description": event.description
        }
        for event in recent_events
    ]
    
    try:
        monitor = SecurityMonitor()
        result = monitor.analyze_events(events_data)
        classification = result.get('classification')
        print(f"[SecurityTask] Analysis complete. Result: {classification}")
        return result
    except Exception as e:
        print(f"[SecurityTask] Error during analysis: {str(e)}")
        return {"error": str(e)}

@shared_task
def auto_learn_climate_preferences_task():
    """
    Periodic task to fetch the last 7 days of climate readings and optimize user settings.
    """
    try:
        time_threshold = timezone.now() - timedelta(days=7)
        recent_readings = Climate.objects.filter(timestamp__gte=time_threshold).order_by('timestamp')
        
        if not recent_readings.exists():
            print("[ClimateTask] Not enough data to auto-learn preferences.")
            return "No data"
            
        readings_data = [
            {
                "temperature": r.temperature,
                "humidity": r.humidity,
                "occupancy": r.occupancy,
                "time": str(r.timestamp.time())
            }
            for r in recent_readings
        ]
        
        optimizer = ClimateOptimizer()
        result = optimizer.auto_learn_preferences(readings_data)
        
        print(f"[ClimateTask] Auto-learning complete. Updated Settings? {result.get('confidence_score', 0) > 0.7}")
        return result
    except Exception as e:
        print(f"[ClimateTask] Error during auto-learning: {str(e)}")
        return {"error": str(e)}
