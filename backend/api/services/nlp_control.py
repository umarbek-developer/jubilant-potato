import json
import os

from groq import Groq

from api.models import ClimateDevice, ConversationHistory, Device, DeviceCommandLog


class NLPControlService:
    def __init__(self):
        self.api_key = os.environ.get("GROQ_API_KEY")
        self.client = Groq(api_key=self.api_key) if self.api_key else None
        self.model_name = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")

    def process_command(self, session_id: str, command: str, user_id: int = 1) -> dict:
        """
        Parses the natural language query dynamically relative to the current smart home state
        using Conversation History. Retrieves a clarifying question or the actionable JSON payload.
        """
        if not self.client:
            raise ValueError("GROQ_API_KEY is not set.")

        # Get existing devices
        devices = list(Device.objects.values("id", "name", "type", "status", "value"))
        climate_devices = list(
            ClimateDevice.objects.values(
                "id", "name", "device_type", "status", "target_temperature"
            )
        )

        # Merge lists for context
        all_devices = devices + climate_devices

        # Get session history
        history_obj, _ = ConversationHistory.objects.get_or_create(
            session_id=session_id
        )
        history_data = history_obj.history_data

        prompt = f"""
        You are an intelligent smart home natural language interface.
        Your goal is to parse user intents and execute them on the available devices.

        AVAILABLE DEVICES:
        {json.dumps(all_devices, indent=2)}

        CONVERSATION HISTORY (Last 10 messages):
        {json.dumps(history_data, indent=2)}

        CURRENT COMMAND: "{command}"

        Analyze the command carefully:
        - If user says "all lights", "every light", "all the lights" → set "all_devices": true, "device_type_filter": "light"
        - If user says "all doors", "all locks", "lock everything" → set "all_devices": true, "device_type_filter": "security"
        - If user says "turn off everything", "shut down", "all off" → set "all_devices": true, "device_type_filter": "all"
        - If user mentions a specific device by name (e.g., "kitchen light", "front door", "thermostat") → match to specific device_id
        - For temperature commands with "thermostat", "temperature", "degrees", "celsius" → look for climate devices
        - Common device name mappings:
          * "light", "lights" → type="light"
          * "door", "lock", "locks", "front door", "garage" → type="security"
          * "thermostat", "temperature", "ac", "heater", "climate" → device_type in climate devices
        - If the command is ambiguous (e.g., "turn it on" with no clear reference), ask a clarifying question

        Output ONLY a valid JSON object matching this structure (no markdown):
        {{
            "is_ambiguous": <boolean>,
            "clarifying_question": "<if ambiguous, place question here, else empty string>",
            "all_devices": <boolean, true if user wants to control all devices of a type>,
            "device_type_filter": "<light|security|climate|all|null - for all_devices commands>",
            "action": {{
                "device_id": <int or null>,
                "device_type": "<general|climate>",
                "action": "<turn_on|turn_off|set_value|set_temp|null>",
                "params": {{
                    "value": <numeric value if set_value or set_temp, else null>
                }}
            }},
            "confirmation_message": "<friendly affirmation reply, e.g. 'Turned off the kitchen lights.'>"
        }}
        """

        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {
                        "role": "system",
                        "content": "You are an intelligent smart home natural language interface.",
                    },
                    {"role": "user", "content": prompt},
                ],
                response_format={"type": "json_object"},
            )
            result_text = response.choices[0].message.content.strip()
            if result_text.startswith("```json"):
                result_text = result_text.replace("```json", "", 1)
            if result_text.endswith("```"):
                result_text = result_text[::-1].replace("```", "", 1)[::-1]

            result = json.loads(result_text.strip())

            # Update History
            history_data.append({"role": "user", "content": command})
            # Check ambiguity routing
            if result.get("is_ambiguous"):
                history_data.append(
                    {"role": "assistant", "content": result.get("clarifying_question")}
                )
                # Keep only last 10
                history_obj.history_data = history_data[-10:]
                history_obj.save()
                return result

            # If valid, execute and log logic
            confirmation = result.get("confirmation_message")
            history_data.append({"role": "assistant", "content": confirmation})
            history_obj.history_data = history_data[-10:]
            history_obj.save()

            # Handle "all devices" commands
            if result.get("all_devices"):
                success = self.execute_all_devices_action(result)
            else:
                action_data = result.get("action", {})
                success = self.execute_action(action_data)

            DeviceCommandLog.objects.create(
                user_id=user_id,
                raw_command=command,
                parsed_action=result,
                success=success,
            )

            return {
                "is_ambiguous": False,
                "confirmation_message": confirmation,
                "success": success,
            }

        except Exception as e:
            raise ValueError(f"NLP Service failed to process command: {str(e)}")

    def execute_all_devices_action(self, result: dict) -> bool:
        """
        Execute action on all devices matching the device_type_filter.
        Used for commands like "turn on all lights" or "turn off everything".
        """
        device_type_filter = result.get("device_type_filter")
        action_data = result.get("action", {})
        action = action_data.get("action")
        params = action_data.get("params", {})

        if not action:
            return False

        try:
            if device_type_filter == "light":
                devices = Device.objects.filter(type="light")
                for device in devices:
                    if action == "turn_on":
                        device.status = True
                    elif action == "turn_off":
                        device.status = False
                    elif action == "set_value":
                        val = params.get("value")
                        if val is not None:
                            device.value = float(val)
                    device.save()
            elif device_type_filter == "security":
                devices = Device.objects.filter(type="security")
                for device in devices:
                    if action == "turn_on":
                        device.status = True
                    elif action == "turn_off":
                        device.status = False
                    device.save()
            elif device_type_filter == "climate":
                devices = ClimateDevice.objects.all()
                for device in devices:
                    if action == "turn_on":
                        device.status = True
                    elif action == "turn_off":
                        device.status = False
                    elif action == "set_temp":
                        val = params.get("value")
                        if val is not None:
                            device.target_temperature = float(val)
                    device.save()
            elif device_type_filter == "all" or device_type_filter is None:
                # Turn off/on ALL devices of all types
                devices = Device.objects.all()
                for device in devices:
                    if action == "turn_on":
                        device.status = True
                    elif action == "turn_off":
                        device.status = False
                    device.save()
                # Also handle climate devices
                climate_devices = ClimateDevice.objects.all()
                for device in climate_devices:
                    if action == "turn_on":
                        device.status = True
                    elif action == "turn_off":
                        device.status = False
                    device.save()
            return True
        except Exception as e:
            print(f"[NLP Execute All] Exception: {str(e)}")
            return False

    def execute_action(self, action_data: dict) -> bool:
        """
        Actually commit the changes to the Django Device or ClimateDevice model.
        """
        device_id = action_data.get("device_id")
        device_type = action_data.get("device_type", "general")
        action = action_data.get("action")
        params = action_data.get("params", {})

        if not device_id or not action:
            return False

        try:
            if device_type == "climate":
                device = ClimateDevice.objects.get(id=device_id)
                if action == "turn_on":
                    device.status = True
                elif action == "turn_off":
                    device.status = False
                elif action == "set_temp":
                    val = params.get("value")
                    if val is not None:
                        device.target_temperature = float(val)
                device.save()
            else:
                device = Device.objects.get(id=device_id)
                if action == "turn_on":
                    device.status = True
                elif action == "turn_off":
                    device.status = False
                elif action == "set_value":
                    val = params.get("value")
                    if val is not None:
                        device.value = float(val)
                device.save()
            return True
        except (Device.DoesNotExist, ClimateDevice.DoesNotExist):
            print(f"[NLP Execute] Device ID {device_id} ({device_type}) not found.")
            return False
        except Exception as e:
            print(f"[NLP Execute] Execution exception: {str(e)}")
            return False
