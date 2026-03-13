import os
import json
from groq import Groq
from api.models import Device

class RuleEngine:
    def __init__(self):
        # Using Groq instead of Gemini
        self.api_key = os.environ.get("GROQ_API_KEY")
        self.client = Groq(api_key=self.api_key) if self.api_key else None
        self.model_name = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")

    def parse_natural_language_rule(self, text: str) -> dict:
        """
        Takes a natural language string and converts it to a structured JSON rule payload.
        Example: "Turn off lights when everyone leaves"
        """
        prompt = f"""
        You are a smart home automation rule parser. Convert the following natural language request into a specific JSON structure.
        
        Request: "{text}"
        
        The JSON must strictly follow this structure and nothing else (no markdown wrapping):
        {{
            "trigger_type": "<time|device_state|presence>",
            "trigger_condition": {{
                "device_type": "<sensor|light|camera|lock|etc>",
                "state": "<on|off|active|inactive|etc>"
                // Include other relevant key-values for the trigger
            }},
            "action_type": "<turn_on|turn_off|set_value|notify>",
            "action_params": {{
                "device_type": "<sensor|light|camera|lock|etc>",
                "state": "<on|off|value>"
                // Include other relevant key-values for the action
            }}
        }}

        Output ONLY VALID JSON.
        """
        
        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": "You are a smart home automation rule parser."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"}
            )
            result_text = response.choices[0].message.content.strip()
            if result_text.startswith("```json"):
                result_text = result_text.replace("```json", "", 1)
            if result_text.endswith("```"):
                result_text = result_text[::-1].replace("```", "", 1)[::-1]
                
            return json.loads(result_text.strip())
        except Exception as e:
            raise ValueError(f"Failed to parse rule with Groq: {str(e)}")

    def suggest_rules(self, devices_data: list) -> list:
        """
        Analyzes the current list of devices and suggests smart automation rules.
        """
        prompt = f"""
        You are an intelligent smart home assistant. Given the following list of devices currently installed in the home, 
        suggest 3 creative and useful automation rules that uniquely combine them to improve the user's life.

        Devices Available:
        {json.dumps(devices_data, indent=2)}
        
        The output must strictly be a JSON array of objects representing the rules, and nothing else (no markdown wrapping).
        Structure:
        [
            {{
                "description": "Natural language description of the rule",
                "trigger_type": "<time|device_state|presence>",
                "trigger_condition": {{ ...key/value pairs... }},
                "action_type": "<turn_on|turn_off|set_value|notify>",
                "action_params": {{ ...key/value pairs... }}
            }}
        ]
        
        Output ONLY VALID JSON.
        """
        
        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": "You are an intelligent smart home assistant."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"}
            )
            result_text = response.choices[0].message.content.strip()
            if result_text.startswith("```json"):
                result_text = result_text.replace("```json", "", 1)
            if result_text.endswith("```"):
                result_text = result_text[::-1].replace("```", "", 1)[::-1]
                
            return json.loads(result_text.strip())
        except Exception as e:
            raise ValueError(f"Failed to suggest rules with Groq: {str(e)}")
            
    def evaluate_rules(self, trigger_device: Device):
        """
        Evaluates active rules against the state of a newly updated device.
        This is typically called via a Django signal.
        """
        from api.models import Rule
        active_rules = Rule.objects.filter(is_active=True, trigger_type='device_state')
        
        triggered_actions = []
        for rule in active_rules:
            condition = rule.trigger_condition
            
            # Simple evaluation logic: Does the rule condition match the device state?
            if condition.get('device_type') == trigger_device.type:
                # E.g., if condition is {"state": True} and device.status == True
                # A more complex engine could use dynamic python eval or specialized operators
                expected_state = condition.get('state')
                if expected_state is not None and str(expected_state).lower() == str(trigger_device.status).lower():
                    # Rule Triggered!
                    triggered_actions.append({
                        "rule_id": rule.id,
                        "action_type": rule.action_type,
                        "action_params": rule.action_params
                    })
                    print(f"[Rule Engine] Triggered Rule #{rule.id}: Executing Action '{rule.action_type}'")
                    # In a real system, you'd dispatch the action (e.g. MQTT message, API call) here
                    
        return triggered_actions
