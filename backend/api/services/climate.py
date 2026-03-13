import os
import json
from groq import Groq
from api.models import ClimateDevice, Climate, Settings

class ClimateOptimizer:
    def __init__(self):
        self.api_key = os.environ.get("GROQ_API_KEY")
        self.client = Groq(api_key=self.api_key) if self.api_key else None
        self.model_name = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")

    def generate_optimization_schedule(self, current_climate: dict, preferences: dict, weather_forecast: dict) -> dict:
        """
        Uses Groq to generate an optimal daily HVAC schedule with estimated energy savings.
        """
        if not self.client:
            raise ValueError("GROQ_API_KEY is not set.")

        prompt = f"""
        You are a smart home Climate Optimization AI. Generate an optimal 24-hour HVAC schedule based on:
        
        Current Home State: {json.dumps(current_climate, indent=2)}
        User Preferences: {json.dumps(preferences, indent=2)}
        Weather Forecast: {json.dumps(weather_forecast, indent=2)}
        
        Output ONLY a JSON object exactly matching this structure (no markdown):
        {{
            "schedule": [
                {{"time": "00:00", "target_temp": <float>, "mode": "<heat|cool|eco>"}},
                {{"time": "06:00", "target_temp": <float>, "mode": "<heat|cool|eco>"}},
                ... (provide key milestone hours)
            ],
            "energy_savings_estimate": "<percentage string, e.g. '12%'>",
            "comfort_score": <float between 0.0 and 10.0>,
            "reasoning": "<brief explanation of the strategic choices>"
        }}
        """

        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": "You are a smart home Climate Optimization AI."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"}
            )
            result_text = response.choices[0].message.content.strip()
            return json.loads(result_text)
        except Exception as e:
            raise ValueError(f"Failed to generate optimization schedule: {str(e)}")

    def generate_scenes(self, devices: list) -> dict:
        """
        Uses Groq to suggest device settings for Morning, Work, Sleep, and Away scenes.
        """
        if not self.client:
            raise ValueError("GROQ_API_KEY is not set.")

        prompt = f"""
        You are a smart home automation engineer. Configure optimal climate scenes for the following HVAC devices:
        {json.dumps(devices, indent=2)}
        
        Provide configurations for 4 specific scenes: Morning, Work, Sleep, Away.
        Output ONLY a JSON object exactly matching this structure (no markdown):
        {{
            "scenes": {{
                "Morning": {{
                    "rationale": "<brief explanation for this scene>",
                    "target_temperature": <float (typical for this scene)>,
                    "devices": [
                        {{"device_id": <int>, "target_temperature": <float>, "status": <boolean>}}
                    ]
                }},
                "Work": {{ ... }},
                "Sleep": {{ ... }},
                "Away": {{ ... }}
            }}
        }}
        """

        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": "You are a smart home automation engineer."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"}
            )
            result_text = response.choices[0].message.content.strip()
            return json.loads(result_text)
        except Exception as e:
            raise ValueError(f"Failed to generate climate scenes: {str(e)}")

    def auto_learn_preferences(self, historical_readings: list) -> dict:
        """
        Analyzes historical data to find patterns and suggests updated temperature/time preferences.
        """
        if not self.client:
            raise ValueError("GROQ_API_KEY is not set.")

        prompt = f"""
        Analyze the following 7 days of climate and occupancy data to find behavioral patterns:
        {json.dumps(historical_readings[:50], indent=2)} (Sampled for brevity)
        
        Based on this data, deduce the occupant's real-world preferences. 
        Output ONLY a JSON object with the updated settings (no markdown):
        {{
            "updated_settings": {{
                "preferred_temperature": <float>,
                "preferred_humidity": <float>,
                "wake_time": "<HH:MM:SS>",
                "sleep_time": "<HH:MM:SS>"
            }},
            "confidence_score": <float 0.0 to 1.0>,
            "pattern_discovered": "<brief description of the behavior pattern found>"
        }}
        """

        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": "You are a pattern recognition AI for smart homes."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"}
            )
            result_text = response.choices[0].message.content.strip()
            result = json.loads(result_text)
            
            # Update Settings in DB if confidence is high
            if result.get("confidence_score", 0) > 0.7:
                settings, _ = Settings.objects.get_or_create(user_id=1)
                new_prefs = result.get("updated_settings", {})
                
                settings.preferred_temperature = new_prefs.get("preferred_temperature", settings.preferred_temperature)
                settings.preferred_humidity = new_prefs.get("preferred_humidity", settings.preferred_humidity)
                settings.wake_time = new_prefs.get("wake_time", settings.wake_time)
                settings.sleep_time = new_prefs.get("sleep_time", settings.sleep_time)
                settings.save()
                
            return result
        except Exception as e:
            raise ValueError(f"Failed to auto-learn preferences: {str(e)}")
