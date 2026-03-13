import os
import json
from groq import Groq
from django.utils import timezone
from api.models import Notification, SecurityEvent, Device, AnalyticsPrediction

class NotificationIntelligence:
    def __init__(self):
        self.api_key = os.environ.get("GROQ_API_KEY")
        self.client = Groq(api_key=self.api_key) if self.api_key else None
        self.model_name = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")

    def process_events(self, events: list) -> list:
        """
        Batched raw events and sends them to Groq to decide on notification strategy.
        'events' is a list of dicts with keys like 'type', 'source', 'description'.
        """
        if not self.client:
            return []

        # Get recent notification history for context (to avoid fatigue)
        recent_notifications = list(Notification.objects.order_by('-created_at')[:20].values('title', 'body', 'priority', 'group_id'))

        prompt = f"""
        You are a smart home notification manager. Analyze these new events and decide which ones deserve a notification.
        Group similar events into a single digest if applicable. Avoid notifying for redundant or low-priority events.
        
        NEW EVENTS:
        {json.dumps(events, indent=2)}
        
        RECENT NOTIFICATION HISTORY:
        {json.dumps(recent_notifications, indent=2)}
        
        Output ONLY a valid JSON list of notification objects. Each object must have:
        {{
            "title": "Short catchy title",
            "body": "User-friendly description",
            "priority": "low|medium|high|critical",
            "action_url": "Optional URL or null",
            "group_id": "Unique string to group similar future events",
            "suppress_until": "ISO timestamp if this type of notification should be silenced for a while, else null"
        }}
        """

        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": "You are a smart home notification manager."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"}
            )
            result_text = response.choices[0].message.content.strip()
            processed_notifications = json.loads(result_text.strip())
            
            created_notifications = []
            for item in processed_notifications:
                notif = Notification.objects.create(
                    title=item.get('title'),
                    body=item.get('body'),
                    priority=item.get('priority', 'medium'),
                    action_url=item.get('action_url'),
                    group_id=item.get('group_id'),
                    suppress_until=item.get('suppress_until')
                )
                created_notifications.append(notif)
            
            return created_notifications
        except Exception as e:
            print(f"Notification Intelligence Error: {str(e)}")
            return []

    def generate_daily_digest(self) -> str:
        """
        Generates a natural language summary of the last 24 hours of activity.
        """
        if not self.client:
            return "AI service unavailable."

        now = timezone.now()
        yesterday = now - timezone.timedelta(days=1)
        
        # Collect data
        security_count = SecurityEvent.objects.filter(timestamp__gte=yesterday).count()
        notifs = list(Notification.objects.filter(created_at__gte=yesterday).values('title', 'priority'))
        
        prompt = f"""
        Summarize the last 24 hours in this smart home. 
        Security Events: {security_count}
        Notifications Sent: {json.dumps(notifs)}
        
        Create a friendly, concise daily digest.
        """
        
        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": "You are a smart home assistant providing a daily digest."},
                    {"role": "user", "content": prompt}
                ]
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            return f"Failed to generate digest: {str(e)}"
