"""
AI Home Assistant Controller for IoT Hub
Handles natural language commands for all system pages
"""

import json
import logging
import os
import re
from datetime import datetime
from difflib import SequenceMatcher

from groq import Groq

from api.models import (
    ClimateDevice,
    Device,
    DeviceCommandLog,
    Notification,
    SecurityEvent,
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class AIHomeAssistant:
    """
    Central AI controller for IoT Hub system.
    Interprets natural language commands and executes actions across all pages.
    """

    def __init__(self):
        self.api_key = os.environ.get("GROQ_API_KEY")
        self.client = Groq(api_key=self.api_key) if self.api_key else None
        self.model_name = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")

        # Device registry - maps device types to actions
        self.device_actions = {
            "light": ["turn_on", "turn_off", "dim", "brighten"],
            "security": ["lock", "unlock", "arm", "disarm"],
            "camera": [
                "activate",
                "deactivate",
                "start_recording",
                "stop_recording",
                "show",
            ],
            "climate": [
                "set_temperature",
                "increase_temp",
                "decrease_temp",
                "turn_on",
                "turn_off",
            ],
            "sensor": ["get_status", "get_reading"],
            "lock": ["lock", "unlock"],
            "thermostat": ["set_temperature", "increase_temp", "decrease_temp"],
        }

        # Action keyword mappings (case insensitive)
        self.action_keywords = {
            # Power control
            "turn on": "turn_on",
            "turn off": "turn_off",
            "enable": "turn_on",
            "disable": "turn_off",
            "activate": "turn_on",
            "deactivate": "turn_off",
            "start": "turn_on",
            "stop": "turn_off",
            "on": "turn_on",
            "off": "turn_off",
            "switch on": "turn_on",
            "switch off": "turn_off",
            # Security
            "lock": "lock",
            "unlock": "unlock",
            "arm": "arm",
            "disarm": "disarm",
            "secure": "lock",
            "open": "unlock",
            # Climate
            "set temperature": "set_temperature",
            "set temp": "set_temperature",
            "increase temperature": "increase_temp",
            "decrease temperature": "decrease_temp",
            "heat": "increase_temp",
            "cool": "decrease_temp",
            # Lighting
            "dim": "dim",
            "brighten": "brighten",
            "set brightness": "set_brightness",
            "set brightness to": "set_brightness",
            # Device management
            "add": "add_device",
            "remove": "remove_device",
            "delete": "remove_device",
            "rename": "rename_device",
            # Camera
            "show": "show_camera",
            "record": "start_recording",
            "stop recording": "stop_recording",
            # Information queries
            "show": "show_info",
            "get": "get_info",
            "list": "list_info",
            "what": "get_info",
            "status": "get_status",
        }

        # Device type keywords
        self.device_type_keywords = {
            "light": ["light", "lights", "lamp", "lamps", "bulb", "bulbs"],
            "security": ["door", "lock", "locks", "alarm", "security"],
            "camera": ["camera", "cameras", "cam", "cams", "feed"],
            "climate": ["thermostat", "temperature", "climate", "ac", "heater", "hvac"],
            "sensor": ["sensor", "sensors", "detector"],
        }

    def normalize_text(self, text):
        """Normalize text for case-insensitive matching."""
        if not text:
            return ""
        return text.lower().strip()

    def normalize_device_name(self, name):
        """Normalize device name for fuzzy matching."""
        if not name:
            return ""
        # Lowercase, remove extra spaces, remove special chars
        normalized = name.lower().strip()
        normalized = re.sub(r"\s+", " ", normalized)
        normalized = re.sub(r"[^\w\s]", "", normalized)
        return normalized

    def fuzzy_match_device(self, device_name, available_devices):
        """
        Fuzzy match device name against available devices.
        Returns matched device or None.
        """
        normalized_query = self.normalize_device_name(device_name)

        best_match = None
        best_score = 0.6  # Minimum similarity threshold

        for device in available_devices:
            device_names = [
                device.get("name", ""),
                device.get("name", "").replace(" ", ""),
            ]

            for dev_name in device_names:
                normalized_dev = self.normalize_device_name(dev_name)

                # Calculate similarity
                ratio = SequenceMatcher(None, normalized_query, normalized_dev).ratio()

                # Also check if query is contained in device name
                if normalized_query in normalized_dev:
                    ratio = max(ratio, 0.8)

                if normalized_dev in normalized_query:
                    ratio = max(ratio, 0.7)

                if ratio > best_score:
                    best_score = ratio
                    best_match = device

        return best_match, best_score

    def extract_action(self, command):
        """Extract action from command."""
        normalized = self.normalize_text(command)

        # Check for temperature commands FIRST (before extracting device)
        temp_actions = [
            "set temperature",
            "set temp",
            "increase temperature",
            "decrease temperature",
            "increase temp",
            "decrease temp",
        ]
        for keyword in temp_actions:
            if keyword in normalized:
                return self.action_keywords.get(keyword), keyword

        # Check for brightness commands
        brightness_actions = ["set brightness", "dim", "brighten"]
        for keyword in brightness_actions:
            if keyword in normalized:
                return self.action_keywords.get(keyword), keyword

        # Check common verb patterns where action words may be separated
        # e.g., 'turn living room light on' -> match 'turn ... on'
        if re.search(r"\bturn\b.*\bon\b", normalized) or re.search(r"\bswitch\b.*\bon\b", normalized):
            return "turn_on", "turn_on"
        if re.search(r"\bturn\b.*\boff\b", normalized) or re.search(r"\bswitch\b.*\boff\b", normalized):
            return "turn_off", "turn_off"

        # Check other actions
        for keyword, action in self.action_keywords.items():
            if keyword in normalized:
                return action, keyword

        return None, None

    def extract_device_name(self, command, action_keyword):
        """Extract device name from command."""
        normalized = self.normalize_text(command)
        # Try to capture patterns like 'turn <device> on' or 'switch <device> off'
        patterns = [
            r"(?:turn|switch)\s+(?:the\s+)?(.+?)\s+(?:on|off)\b",
            r"(?:turn|switch)\s+(?:on|off)\s+(?:the\s+)?(.+)",
            r"(?:remove|delete|add|rename)\s+(?:the\s+)?(.+)$",
            r"(?:set|dim|brighten)\s+(?:the\s+)?(.+?)\s*(?:to|by|)$",
        ]

        for pat in patterns:
            m = re.search(pat, command, flags=re.IGNORECASE)
            if m:
                name = m.group(1)
                # strip filler words
                name = re.sub(r"\b(the|a|an|please|to|for|my)\b", "", name, flags=re.IGNORECASE)
                return name.strip()

        # Fallback: remove explicit action keyword if present
        device_part = normalized
        if action_keyword and action_keyword in device_part:
            device_part = device_part.replace(action_keyword, "")

        # Remove common filler words
        fillers = ["the", "a", "an", "to", "please", "can you", "i want", "in the", "in"]
        for filler in fillers:
            device_part = re.sub(rf"\b{filler}\b", "", device_part, flags=re.IGNORECASE)

        return device_part.strip()

    def extract_temperature(self, command):
        """Extract temperature value from command."""
        normalized = self.normalize_text(command)

        # Look for patterns like "20 degrees", "20°C", "temp 20"
        patterns = [
            r"(\d+)\s*(?:degrees|°|c|celsius|temp|temperature)",
            r"(?:set|to)\s*(\d+)",
        ]

        for pattern in patterns:
            match = re.search(pattern, normalized)
            if match:
                return int(match.group(1))

        return None

    def extract_brightness(self, command):
        """Extract brightness value from command."""
        normalized = self.normalize_text(command)

        patterns = [
            r"(\d+)\s*(?:percent|%)",
            r"to\s*(\d+)",
        ]

        for pattern in patterns:
            match = re.search(pattern, normalized)
            if match:
                return int(match.group(1))

        return None

    def get_all_devices(self):
        """Get all devices from database."""
        devices = []

        # Get regular devices
        try:
            device_qs = Device.objects.all().values(
                "id", "name", "type", "status", "value"
            )
            for d in device_qs:
                devices.append(
                    {
                        "id": d["id"],
                        "name": d["name"],
                        "type": d["type"],
                        "status": d["status"],
                        "value": d["value"],
                        "device_category": "general",
                    }
                )
        except Exception as e:
            logger.error(f"Error fetching devices: {e}")

        # Get climate devices
        try:
            climate_qs = ClimateDevice.objects.all().values(
                "id", "name", "device_type", "status", "target_temperature"
            )
            for d in climate_qs:
                devices.append(
                    {
                        "id": d["id"],
                        "name": d["name"],
                        "type": d["device_type"],
                        "status": d["status"],
                        "value": d.get("target_temperature", 22),
                        "device_category": "climate",
                    }
                )
        except Exception as e:
            logger.error(f"Error fetching climate devices: {e}")

        return devices

    def log_action(self, user_id, command, action, device, success):
        """Log AI action to database."""
        try:
            DeviceCommandLog.objects.create(
                user_id=user_id,
                raw_command=command,
                parsed_action={"action": action, "device": device, "success": success},
                success=success,
            )
            logger.info(
                f"[{datetime.now().strftime('%H:%M:%S')}] command: '{command}' | action: {action} | device: {device} | status: {'success' if success else 'failed'}"
            )
        except Exception as e:
            logger.error(f"Error logging action: {e}")

    def execute_action(self, action, device, params=None):
        """Execute action on device."""
        try:
            if not device and action != "add_device":
                return False, "No device specified"

            # Allow 'device' to be a simple name string in some cases
            if isinstance(device, str):
                # try to fuzzy match name to get id
                all_devices = self.get_all_devices()
                matched, _ = self.fuzzy_match_device(device, all_devices)
                device = matched if matched else {"name": device}

            # Handle adding a new device without needing an existing device
            if action == "add_device":
                name = params.get("name") if params else None
                dtype = params.get("type") if params else "light"
                if not name:
                    return False, "No device name provided to add"
                new_dev = Device.objects.create(name=name, type=dtype, status=False, value=0)
                return True, f"Device '{new_dev.name}' added"

            device_category = device.get("device_category", "general")
            device_id = device.get("id")
            device_type = device.get("type")

            if device_category == "climate":
                # Handle climate devices
                try:
                    climate_device = ClimateDevice.objects.get(id=device_id)

                    if action == "turn_on":
                        climate_device.status = True
                        climate_device.save()
                        return True, f"{climate_device.name} turned on"

                    elif action == "turn_off":
                        climate_device.status = False
                        climate_device.save()
                        return True, f"{climate_device.name} turned off"

                    elif action == "set_temperature":
                        temp = params.get("value") if params else None
                        if temp:
                            climate_device.target_temperature = float(temp)
                            climate_device.save()
                            return True, f"{climate_device.name} set to {temp}°C"

                    elif action == "increase_temp":
                        climate_device.target_temperature = min(
                            30, climate_device.target_temperature + 1
                        )
                        climate_device.save()
                        return (
                            True,
                            f"{climate_device.name} increased to {climate_device.target_temperature}°C",
                        )

                    elif action == "decrease_temp":
                        climate_device.target_temperature = max(
                            16, climate_device.target_temperature - 1
                        )
                        climate_device.save()
                        return (
                            True,
                            f"{climate_device.name} decreased to {climate_device.target_temperature}°C",
                        )

                except ClimateDevice.DoesNotExist:
                    return False, "Climate device not found"

            else:
                # Handle regular devices
                try:
                    db_device = None
                    if device_id:
                        db_device = Device.objects.get(id=device_id)
                    else:
                        # try find by exact name
                        db_device = Device.objects.filter(name__iexact=device.get("name", "")).first()
                    if not db_device:
                        return False, "Device not found"

                    if action == "turn_on":
                        db_device.status = True
                        db_device.save()
                        return True, f"{db_device.name} turned on"

                    elif action == "turn_off":
                        db_device.status = False
                        db_device.save()
                        return True, f"{db_device.name} turned off"

                    elif action == "lock":
                        db_device.status = True
                        db_device.save()
                        return True, f"{db_device.name} locked"

                    elif action == "unlock":
                        db_device.status = False
                        db_device.save()
                        return True, f"{db_device.name} unlocked"

                    elif action == "set_brightness":
                        brightness = params.get("value") if params else None
                        if brightness:
                            db_device.value = float(brightness)
                            db_device.status = brightness > 0
                            db_device.save()
                            return (
                                True,
                                f"{db_device.name} brightness set to {brightness}%",
                            )

                    elif action == "dim":
                        db_device.value = max(0, db_device.value - 20)
                        db_device.status = db_device.value > 0
                        db_device.save()
                        return True, f"{db_device.name} dimmed to {db_device.value}%"

                    elif action == "brighten":
                        db_device.value = min(100, db_device.value + 20)
                        db_device.status = True
                        db_device.save()
                        return (
                            True,
                            f"{db_device.name} brightened to {db_device.value}%",
                        )

                    elif action == "remove_device":
                        device_name = db_device.name
                        db_device.delete()
                        return True, f"{device_name} removed"
                    elif action == "rename_device":
                        new_name = params.get("new_name") if params else None
                        if not new_name:
                            return False, "No new name provided"
                        old = db_device.name
                        db_device.name = new_name
                        db_device.save()
                        return True, f"{old} renamed to {new_name}"

                except Device.DoesNotExist:
                    return False, "Device not found"

            return False, f"Action '{action}' not supported for this device"

        except Exception as e:
            logger.error(f"Error executing action: {e}")
            return False, str(e)

    def execute_bulk_action(self, action, device_type_filter, params=None):
        """Execute action on multiple devices."""
        success_count = 0
        total_count = 0

        try:
            if device_type_filter == "light" or device_type_filter == "lights":
                devices = Device.objects.filter(type="light")
                for device in devices:
                    total_count += 1
                    success, _ = self.execute_action(
                        action,
                        {
                            "id": device.id,
                            "name": device.name,
                            "type": device.type,
                            "device_category": "general",
                        },
                        params,
                    )
                    if success:
                        success_count += 1

            elif device_type_filter == "security" or device_type_filter == "lock":
                devices = Device.objects.filter(type="security")
                for device in devices:
                    total_count += 1
                    success, _ = self.execute_action(
                        action,
                        {
                            "id": device.id,
                            "name": device.name,
                            "type": device.type,
                            "device_category": "general",
                        },
                        params,
                    )
                    if success:
                        success_count += 1

            elif device_type_filter == "camera":
                # Cameras are handled differently - they're not in Device model
                # This would need integration with your camera system
                return True, f"Camera command '{action}' executed"

            elif device_type_filter == "climate" or device_type_filter == "all":
                # Handle climate devices
                devices = ClimateDevice.objects.all()
                for device in devices:
                    total_count += 1
                    success, _ = self.execute_action(
                        action,
                        {
                            "id": device.id,
                            "name": device.name,
                            "type": device.device_type,
                            "device_category": "climate",
                        },
                        params,
                    )
                    if success:
                        success_count += 1

                # Also handle all regular devices if 'all'
                if device_type_filter == "all":
                    devices = Device.objects.all()
                    for device in devices:
                        total_count += 1
                        success, _ = self.execute_action(
                            action,
                            {
                                "id": device.id,
                                "name": device.name,
                                "type": device.type,
                                "device_category": "general",
                            },
                            params,
                        )
                        if success:
                            success_count += 1

            return success_count > 0, f"{success_count}/{total_count} devices updated"

        except Exception as e:
            logger.error(f"Error executing bulk action: {e}")
            return False, str(e)

    def get_info(self, info_type):
        """Get information about system."""
        try:
            if info_type == "device_status" or info_type == "devices":
                devices = self.get_all_devices()
                on_count = sum(1 for d in devices if d.get("status"))
                return True, f"{len(devices)} devices total, {on_count} active"

            elif info_type == "security_events" or info_type == "events":
                count = SecurityEvent.objects.count()
                return True, f"{count} security events logged"

            elif info_type == "cameras" or info_type == "active_cameras":
                # This would need integration with camera system
                return True, "Camera status retrieved"

            return False, "Info type not recognized"

        except Exception as e:
            logger.error(f"Error getting info: {e}")
            return False, str(e)

    def process_command(self, command, user_id=1, session_id="default"):
        """
        Main entry point for processing natural language commands.

        Args:
            command: Natural language command string
            user_id: ID of user making request
            session_id: Session identifier for conversation history

        Returns:
            dict: {
                'success': bool,
                'message': str,
                'action': str,
                'device': str,
                'data': dict (optional)
            }
        """
        if not command:
            return {
                "success": False,
                "message": "I didn't hear anything. Please give me a command.",
            }

        original_command = command
        command = self.normalize_text(command)

        logger.info(f"Processing command: '{original_command}'")

        # Get all available devices for matching
        all_devices = self.get_all_devices()

        # Extract action
        action, action_keyword = self.extract_action(command)

        if not action:
            # Try using AI to parse complex commands
            return self._ai_parse_command(original_command, user_id, session_id)

        # Handle temperature commands specially
        if action == "set_temperature":
            temperature = self.extract_temperature(command)
            # Find climate devices
            climate_devices = [
                d for d in all_devices if d.get("device_category") == "climate"
            ]
            if climate_devices:
                # Apply to first climate device (thermostat)
                target_device = climate_devices[0]
                success, message = self.execute_action(
                    action, target_device, {"value": temperature}
                )
                self.log_action(
                    user_id,
                    original_command,
                    action,
                    target_device.get("name", "thermostat"),
                    success,
                )
                return {
                    "success": success,
                    "message": message,
                    "action": action,
                    "device": target_device.get("name", "thermostat"),
                }
            else:
                return {
                    "success": False,
                    "message": "No thermostat or climate device found.",
                }

        # Handle info queries specially
        if action in ["get_info", "get_status", "show_info", "list_info"]:
            info_type = "device_status"
            if "security" in command or "event" in command:
                info_type = "security_events"
            elif "camera" in command or "cameras" in command:
                info_type = "cameras"
            success, message = self.get_info(info_type)
            self.log_action(user_id, original_command, "get_info", info_type, success)
            return {
                "success": success,
                "message": message,
                "action": "get_info",
                "device": "system",
            }

        # Extract device name
        device_name = self.extract_device_name(command, action_keyword)

        # Check for bulk commands (all lights, all doors, etc.)
        is_bulk = any(word in command for word in ["all", "every", "everything"])

        # Extract temperature if applicable
        temperature = self.extract_temperature(command)

        # Extract brightness if applicable
        brightness = self.extract_brightness(command)

        # Handle bulk actions
        if is_bulk:
            # Determine device type from command
            device_type = None
            if "light" in command:
                device_type = "light"
            elif "door" in command or "lock" in command:
                device_type = "security"
            elif "camera" in command:
                device_type = "camera"
            elif (
                "climate" in command
                or "temperature" in command
                or "thermostat" in command
            ):
                device_type = "climate"
            elif "everything" in command or "all" in command and device_type is None:
                device_type = "all"

            if device_type:
                params = {}
                if temperature:
                    params["value"] = temperature
                if brightness:
                    params["value"] = brightness

                success, message = self.execute_bulk_action(action, device_type, params)
                self.log_action(
                    user_id, original_command, f"bulk_{action}", device_type, success
                )

                return {
                    "success": success,
                    "message": message,
                    "action": f"bulk_{action}",
                    "device": device_type,
                }

        # Match device
        matched_device, confidence = self.fuzzy_match_device(device_name, all_devices)

        if not matched_device:
            # Check if device_name is empty (command without device)
            if not device_name or device_name.strip() == "":
                return {
                    "success": False,
                    "message": f"I didn't understand which device to control. Try: 'Turn on living room light'",
                    "action": action,
                    "device": None,
                }

            # Try to find similar device names for suggestion
            suggestions = []
            for device in all_devices:
                if (
                    SequenceMatcher(
                        None,
                        self.normalize_device_name(device_name),
                        self.normalize_device_name(device["name"]),
                    ).ratio()
                    > 0.4
                ):
                    suggestions.append(device["name"])

            if suggestions:
                return {
                    "success": False,
                    "message": f"I couldn't find '{device_name}'. Did you mean: {', '.join(suggestions[:3])}?",
                }

            return {
                "success": False,
                "message": f"I couldn't find a device named '{device_name}'. Please check the device name.",
            }

        # Prepare parameters
        params = {}
        if temperature:
            params["value"] = temperature
        if brightness:
            params["value"] = brightness

        # Execute action
        success, message = self.execute_action(action, matched_device, params)

        # Log action
        self.log_action(
            user_id,
            original_command,
            action,
            matched_device.get("name", "unknown"),
            success,
        )

        return {
            "success": success,
            "message": message,
            "action": action,
            "device": matched_device.get("name", "unknown"),
            "data": params,
        }

    def _ai_parse_command(self, command, user_id, session_id):
        """Use AI to parse complex commands."""
        if not self.client:
            return {
                "success": False,
                "message": "AI service unavailable. Please use simple commands like 'turn on lights'.",
            }

        all_devices = self.get_all_devices()

        prompt = f"""
        You are an intelligent smart home assistant. Parse this command and extract the action and device.

        AVAILABLE DEVICES:
        {json.dumps(all_devices, indent=2)}

        COMMAND: "{command}"

        Extract:
        1. Action (turn_on, turn_off, lock, unlock, set_temperature, set_brightness, dim, brighten, etc.)
        2. Device name (match to available devices)
        3. Parameters (temperature value, brightness value, etc.)
        4. Is this a bulk command (all lights, all doors, etc.)?

        Output ONLY valid JSON:
        {{
            "action": "<action>",
            "device_name": "<device name or null for bulk>",
            "is_bulk": <boolean>,
            "device_type": "<light|security|climate|camera|all|null>",
            "parameters": {{
                "value": <number or null>
            }},
            "confidence": <0-1>
        }}
        """

        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {
                        "role": "system",
                        "content": "You are a smart home command parser.",
                    },
                    {"role": "user", "content": prompt},
                ],
                response_format={"type": "json_object"},
            )

            result = json.loads(response.choices[0].message.content.strip())

            # Execute based on AI parsing
            if result.get("is_bulk"):
                success, message = self.execute_bulk_action(
                    result.get("action"),
                    result.get("device_type"),
                    result.get("parameters"),
                )
            else:
                device_name = result.get("device_name")
                matched_device, _ = (
                    self.fuzzy_match_device(device_name, all_devices)
                    if device_name
                    else (None, 0)
                )
                success, message = self.execute_action(
                    result.get("action"), matched_device, result.get("parameters")
                )

            self.log_action(
                user_id,
                command,
                result.get("action"),
                result.get("device_name", "bulk"),
                success,
            )

            return {
                "success": success,
                "message": message,
                "action": result.get("action"),
                "device": result.get("device_name", "bulk"),
            }

        except Exception as e:
            logger.error(f"AI parsing error: {e}")
            return {
                "success": False,
                "message": f"I couldn't understand that command. Try: 'Turn on living room light'",
            }
