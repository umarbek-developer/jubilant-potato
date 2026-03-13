import os
import json
from groq import Groq
from api.models import Device, AnalyticsPrediction

class AnalyticsService:
    def __init__(self):
        self.api_key = os.environ.get("GROQ_API_KEY")
        self.client = Groq(api_key=self.api_key) if self.api_key else None
        self.model_name = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")

    def generate_predictions(self, device_data: dict) -> dict:
        """
        Uses Groq to predict energy usage, unusual activity, and failure probability.
        Since we don't have massive historical databases, we pass the current state and ask the LLM 
        to simulate and deduce the predictions based on typical IoT patterns.
        """
        prompt = f"""
        You are an advanced IoT predictive analytics engine. Analyze the following device state:
        
        Device: {json.dumps(device_data, indent=2)}
        
        Generate predictive analytics for the next 24 hours. The output MUST strictly be a JSON object with this structure (no markdown):
        {{
            "energy_usage_next_24h": {{
                "value": "<estimated kWh>",
                "confidence_score": <float 0.0-1.0>,
                "recommendation": "<actionable advice>"
            }},
            "unusual_activity": {{
                "detected": <boolean>,
                "confidence_score": <float 0.0-1.0>,
                "reason": "<explanation if true, or 'None' if false>"
            }},
            "failure_probability": {{
                "likelihood": <float 0.0-1.0>,
                "confidence_score": <float 0.0-1.0>,
                "maintenance_action": "<suggested action to prevent failure>"
            }}
        }}

        Output ONLY VALID JSON.
        """
        
        if not self.client:
            raise ValueError("GROQ_API_KEY environment variable is missing.")

        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": "You are an advanced IoT predictive analytics engine."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"}
            )
            result_text = response.choices[0].message.content.strip()
            return json.loads(result_text.strip())
        except Exception as e:
            raise ValueError(f"Failed to generate predictions: {str(e)}")

    def run_and_store_predictions(self, device: Device):
        """
        Runs the predictions for a specific device and stores them in the database.
        """
        device_data = {
            "id": device.id,
            "name": device.name,
            "type": device.type,
            "status": device.status,
            "value": device.value
        }
        
        predictions = self.generate_predictions(device_data)
        metrics = []
        
        # Store Energy Usage Prediction
        if "energy_usage_next_24h" in predictions:
            pred = AnalyticsPrediction.objects.create(
                device=device,
                prediction_type='energy_usage',
                predicted_value=predictions["energy_usage_next_24h"],
                confidence_score=predictions["energy_usage_next_24h"].get("confidence_score", 0.0)
            )
            metrics.append(pred)
            
        # Store Unusual Activity
        if "unusual_activity" in predictions:
            pred = AnalyticsPrediction.objects.create(
                device=device,
                prediction_type='anomaly',
                predicted_value=predictions["unusual_activity"],
                confidence_score=predictions["unusual_activity"].get("confidence_score", 0.0)
            )
            metrics.append(pred)
            
        # Store Failure Probability
        if "failure_probability" in predictions:
            pred = AnalyticsPrediction.objects.create(
                device=device,
                prediction_type='failure_probability',
                predicted_value=predictions["failure_probability"],
                confidence_score=predictions["failure_probability"].get("confidence_score", 0.0)
            )
            metrics.append(pred)
            
        return predictions

class AnomalyDetector:
    def __init__(self):
        self.api_key = os.environ.get("GROQ_API_KEY")
        self.client = Groq(api_key=self.api_key) if self.api_key else None
        self.model_name = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")

    def evaluate(self, device: Device):
        """
        To be called in a Django signal. Compares real-time state vs. a prompt baseline to detect anomalies.
        """
        prompt = f"""
        You are a real-time IoT anomaly detector. Analyze this device update:
        
        Device ID: {device.id}
        Name: {device.name}
        Type: {device.type}
        Status: {"Active/On" if device.status else "Inactive/Off"}
        Value (e.g., Temp, Power): {device.value}
        
        Is this state highly anomalous and dangerous (e.g., an oven left on for too long, temperature skyrocketing)?
        Output ONLY a valid JSON object strictly matching this format (no markdown):
        {{
            "is_anomaly": <boolean>,
            "severity": "<low|medium|high|critical>",
            "alert_message": "<alert message if anomaly, else empty string>"
        }}
        """
        
        if not self.client:
            print("[AnomalyDetector] Skipped: GROQ_API_KEY environment variable is missing.")
            return

        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": "You are a real-time IoT anomaly detector."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"}
            )
            result_text = response.choices[0].message.content.strip()
            result = json.loads(result_text.strip())
            
            # If an anomaly is detected, log it or trigger a DB record
            if result.get("is_anomaly"):
                print(f"[ANOMALY DETECTOR TRIGGERED] {result.get('severity')}: {result.get('alert_message')}")
                # You could also store this as an AnalyticsPrediction with type 'realtime_anomaly'
                AnalyticsPrediction.objects.create(
                    device=device,
                    prediction_type='realtime_anomaly',
                    predicted_value=result,
                    confidence_score=0.95
                )
                
        except Exception as e:
            print(f"[AnomalyDetector] Failed to evaluate anomaly for device {device.id}: {str(e)}")
