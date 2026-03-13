import os
import json
from groq import Groq
from api.models import SecurityEvent, GuestAccess, SecurityAnalysisResult

class SecurityMonitor:
    def __init__(self):
        self.api_key = os.environ.get("GROQ_API_KEY")
        self.client = Groq(api_key=self.api_key) if self.api_key else None
        self.model_name = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")

    def analyze_events(self, events: list) -> dict:
        """
        Takes a list of event dictionaries, sends them to Groq for context-aware 
        security analysis, and returns a JSON threat assessment.
        """
        if not self.client:
            raise ValueError("GROQ_API_KEY is not set.")

        prompt = f"""
        You are a highly intelligent smart home security monitor. Analyze this batch of recent security events:
        
        {json.dumps(events, indent=2)}
        
        Given the sequence and context of these events, categorize the overall situation.
        Return ONLY a JSON object exactly matching this structure (no markdown):
        {{
            "classification": "<safe|suspicious|threat>",
            "confidence_score": <float between 0.0 and 1.0>,
            "recommended_action": "<actionable advice, e.g. 'lock all doors', 'trigger alarm', 'none'>",
            "reasoning": "<brief explanation>"
        }}
        """

        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": "You are a highly intelligent smart home security monitor."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"}
            )
            result_text = response.choices[0].message.content.strip()
            result = json.loads(result_text.strip())
            
            # Save the analysis result in the DB
            SecurityAnalysisResult.objects.create(
                analyzed_events_count=len(events),
                classification=result.get("classification", "suspicious"),
                confidence_score=result.get("confidence_score", 0.0),
                recommended_action=result.get("recommended_action", ""),
                raw_gemini_analysis=result
            )
            
            return result
        except Exception as e:
            raise ValueError(f"Failed to analyze events: {str(e)}")

class GuestAccessManager:
    def __init__(self):
        self.api_key = os.environ.get("GROQ_API_KEY")
        self.client = Groq(api_key=self.api_key) if self.api_key else None
        self.model_name = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")

    def generate_access_rules(self, guest: GuestAccess) -> list:
        """
        Uses Groq to translate a guest profile and timeline into specific smart home access rules.
        """
        if not self.client:
            raise ValueError("GROQ_API_KEY is not set.")

        prompt = f"""
        You manage a smart home access control system. Create a set of device access rules for the following guest profile:
        
        Guest Name: {guest.guest_name}
        Profile/Purpose: {guest.profile_details}
        Access Start: {guest.access_start}
        Access End: {guest.access_end}
        
        Output ONLY a JSON array of rule objects structured exactly like this (no markdown):
        [
            {{
                "device_type": "<e.g., 'front_door_lock', 'thermostat', 'guest_bedroom_lights'>",
                "permission": "<grant|deny>",
                "condition": "<custom condition based on the profile, e.g. 'only between 9 AM and 5 PM'>"
            }}
        ]
        """
        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": "You manage a smart home access control system."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"}
            )
            result_text = response.choices[0].message.content.strip()
            generated_rules = json.loads(result_text.strip())
            
            # Update the guest record
            guest.auto_generated_rules = generated_rules
            guest.save()
            
            return generated_rules
        except Exception as e:
            raise ValueError(f"Failed to generate guest rules: {str(e)}")
