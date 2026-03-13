from django.db import models

class Device(models.Model):
    name = models.CharField(max_length=100)
    type = models.CharField(max_length=50)
    status = models.BooleanField(default=False)
    value = models.FloatField(default=0.0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.type})"

class Rule(models.Model):
    trigger_type = models.CharField(max_length=50) # e.g., 'time', 'device_state'
    trigger_condition = models.JSONField() # e.g., {"device_type": "light", "state": "off"}
    action_type = models.CharField(max_length=50) # e.g., 'turn_off', 'notify'
    action_params = models.JSONField() # e.g., {"device_id": 1, "state": "off"}
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Rule: IF {self.trigger_type} THEN {self.action_type}"

class AnalyticsPrediction(models.Model):
    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name='predictions')
    prediction_type = models.CharField(max_length=50) # e.g., 'energy_usage', 'anomaly', 'failure_probability'
    predicted_value = models.JSONField() 
    confidence_score = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.prediction_type} for {self.device.name}"

class SecurityEvent(models.Model):
    timestamp = models.DateTimeField(auto_now_add=True)
    source = models.CharField(max_length=100) # e.g., 'Camera 1', 'Front Door Lock'
    event_type = models.CharField(max_length=50) # e.g., 'motion_detected', 'door_unlocked', 'failed_login'
    description = models.TextField()

    def __str__(self):
        return f"[{self.timestamp}] {self.source} - {self.event_type}"

class GuestAccess(models.Model):
    guest_name = models.CharField(max_length=100)
    profile_details = models.TextField() # E.g., 'Plumber coming to fix the sink', 'House sitter'
    access_start = models.DateTimeField()
    access_end = models.DateTimeField()
    auto_generated_rules = models.JSONField(blank=True, null=True)

    def __str__(self):
        return self.guest_name

class SecurityAnalysisResult(models.Model):
    timestamp = models.DateTimeField(auto_now_add=True)
    analyzed_events_count = models.IntegerField()
    classification = models.CharField(max_length=50) # 'safe', 'suspicious', 'threat'
    confidence_score = models.FloatField()
    recommended_action = models.TextField()
    raw_gemini_analysis = models.JSONField()

    def __str__(self):
        return f"{self.classification} Assessment ({self.timestamp})"

class Settings(models.Model):
    user_id = models.IntegerField(default=1) # Simplified for single-user dashboard
    preferred_temperature = models.FloatField(default=22.0)
    preferred_humidity = models.FloatField(default=45.0)
    wake_time = models.TimeField(default='07:00:00')
    sleep_time = models.TimeField(default='23:00:00')
    auto_learn_enabled = models.BooleanField(default=True)

    def __str__(self):
        return f"Settings for User {self.user_id}"

class ClimateDevice(models.Model):
    name = models.CharField(max_length=100)
    device_type = models.CharField(max_length=50) # 'thermostat', 'ac', 'heater'
    status = models.BooleanField(default=False)
    target_temperature = models.FloatField(default=22.0)

    def __str__(self):
        return self.name

class Climate(models.Model):
    device = models.ForeignKey(ClimateDevice, on_delete=models.CASCADE, related_name='readings')
    temperature = models.FloatField()
    humidity = models.FloatField()
    occupancy = models.BooleanField(default=False)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.device.name} Reading at {self.timestamp}"

class DeviceCommandLog(models.Model):
    user_id = models.IntegerField(default=1) # Simplified for single-user dashboard
    raw_command = models.TextField()
    parsed_action = models.JSONField(blank=True, null=True)
    success = models.BooleanField(default=False)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"User {self.user_id}: {self.raw_command[:50]}"

class ConversationHistory(models.Model):
    session_id = models.CharField(max_length=255, unique=True)
    history_data = models.JSONField(default=list) # Stores the last 10 Q&A pairs
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Session: {self.session_id}"

class Notification(models.Model):
    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('critical', 'Critical'),
    ]
    
    title = models.CharField(max_length=200)
    body = models.TextField()
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='medium')
    action_url = models.CharField(max_length=255, blank=True, null=True)
    group_id = models.CharField(max_length=100, blank=True, null=True)
    suppress_until = models.DateTimeField(blank=True, null=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    # Stores preference learning context
    metadata = models.JSONField(default=dict, blank=True)

    def __str__(self):
        return self.title
