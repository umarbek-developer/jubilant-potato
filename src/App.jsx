import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Sparkles, X } from "lucide-react";

const METEOSOURCE_API_KEY =
  process.env.REACT_APP_METEOSOURCE_API_KEY || "YOUR_METEOSOURCE_API_KEY";
const OPENWEATHER_API_KEY =
  process.env.REACT_APP_OPENWEATHER_API_KEY || "YOUR_OPENWEATHER_API_KEY";
const TASHKENT_LAT = 41.2995;
const TASHKENT_LON = 69.2401;
const TASHKENT_CITY = "Tashkent";
const TASHKENT_STATE = "Tashkent";
const TASHKENT_COUNTRY = "Uzbekistan";

import DashboardPage from "./components/DashboardPage";
import ClimatePage from "./components/ClimatePage";
import LightingPage from "./components/LightingPage";
import SecurityPage from "./components/SecurityPage";
import AnalyticsPage from "./components/AnalyticsPage";
import DevicesPage from "./components/DevicesPage";
import SettingsPage from "./components/SettingsPage";
import AutomationPage from "./components/AutomationPage";
import NotificationsPage from "./components/NotificationsPage";
import CreateRulePage from "./components/CreateRulePage";
import Navigation from "./components/Navigation";
import UsersPage from "./components/UsersPage";
import CamerasPage from "./components/CamerasPage";
import ScenesRoutinesPage from "./components/ScenesRoutinesPage";
import GuestAccessPage from "./components/GuestAccessPage";
import DeviceManager from "./components/DeviceManager"; // Implemented backend CRUD
import SmartChat from "./components/SmartChat";

// Backend API URL
const DEVICES_API = "http://127.0.0.1:8000/api/devices/";

// Dummy device data generator (Keep as fallback or for initial dev)
function generateDeviceData() {
    return [
    {
      id: 1,
      name: "Living Room Light",
      type: "light",
      status: true,
      value: 70,
      room: "Living Room",
    },
    {
      id: 2,
      name: "Bedroom Light",
      type: "light",
      status: false,
      value: 40,
      room: "Bedroom",
    },
    {
      id: 3,
      name: "Kitchen Light",
      type: "light",
      status: true,
      value: 100,
      room: "Kitchen",
    },
    {
      id: 4,
      name: "Temperature Sensor",
      type: "sensor",
      temperature: Math.floor(Math.random() * 10) + 20,
    },
    {
      id: 5,
      name: "Humidity Sensor",
      type: "sensor",
      humidity: Math.floor(Math.random() * 30) + 40,
    },
    {
      id: 6,
      name: "Power Sensor",
      type: "sensor",
      power: Math.floor(Math.random() * 200) + 100,
    },
    {
      id: 7,
      name: "Air Quality Sensor",
      type: "sensor",
      airQuality: ["Good", "Moderate", "Poor"][Math.floor(Math.random() * 3)],
    },
  ];
}

export default function IoTDashboard() {
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [deviceData, setDeviceData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [climateDevices, setClimateDevices] = useState([]);
  const [lastAiUpdate, setLastAiUpdate] = useState(null);
  const [rules, setRules] = useState([
    {
      id: 1,
      name: "Evening Mode",
      enabled: true,
      trigger: "6:00 PM",
      actions: ["Turn on lights", "Lock doors"],
    },
    {
      id: 2,
      name: "Morning Routine",
      enabled: true,
      trigger: "7:00 AM",
      actions: ["Unlock door", "Start coffee"],
    },
    {
      id: 3,
      name: "Away Mode",
      enabled: false,
      trigger: "When leaving",
      actions: ["Turn off all lights", "Arm security"],
    },
    {
      id: 4,
      name: "Movie Time",
      enabled: true,
      trigger: "Manual",
      actions: ["Dim lights", "Close blinds"],
    },
  ]);
  const [ruleToEdit, setRuleToEdit] = useState(null);
  const [cameras, setCameras] = useState([
    {
      id: 1,
      name: "Front Door Camera",
      status: "active",
      location: "Entrance",
      recording: true,
      details: "High-resolution feed, equipped with night vision.",
      nightVision: true,
      recordingQuality: "1080p",
      motionDetectionSensitivity: 70,
    },
    {
      id: 2,
      name: "Backyard Camera",
      status: "active",
      location: "Garden",
      recording: true,
      details: "Wide-angle lens, motion-activated recording.",
      nightVision: false,
      recordingQuality: "720p",
      motionDetectionSensitivity: 50,
    },
    {
      id: 3,
      name: "Garage Camera",
      status: "inactive",
      location: "Parking",
      recording: false,
      details: "Currently offline for maintenance.",
      nightVision: false,
      recordingQuality: "480p",
      motionDetectionSensitivity: 30,
    },
    {
      id: 4,
      name: "Living Room Camera",
      status: "active",
      location: "Indoor",
      recording: false,
      details: "Two-way audio, pet detection.",
      nightVision: true,
      recordingQuality: "1080p",
      motionDetectionSensitivity: 80,
    },
  ]);

  const fetchBackendDevices = useCallback(
    async (fromAi = false) => {
      try {
        const resp = await axios.get(DEVICES_API);
        setDeviceData(resp.data);
        setIsLoading(false);

        if (fromAi) {
          setLastAiUpdate(new Date());
        }

        // Also fetch climate devices
        try {
          const climateResp = await axios.get(
            "http://127.0.0.1:8000/api/climate/devices/",
          );
          setClimateDevices(climateResp.data);
        } catch (err) {
          console.error("Error fetching climate devices:", err);
        }
      } catch (err) {
        console.error("Error fetching backend devices:", err);
        // Fallback if backend is down
        if (deviceData.length === 0) setDeviceData(generateDeviceData());
        setIsLoading(false);
      }
    },
    [DEVICES_API, deviceData.length],
  );

  useEffect(() => {
    fetchBackendDevices();
    const interval = setInterval(fetchBackendDevices, 5000); // Poll every 5 seconds for AI changes
    return () => clearInterval(interval);
  }, [fetchBackendDevices]);

  useEffect(() => {
    const fetchRealtimeData = async () => {
      if (deviceData.length === 0) return;

      let updatedData = [...deviceData];
      let hasChanged = false;

      // Fetch Temperature and Humidity from Meteosource
      try {
        const meteosourceResponse = await fetch(
          `https://www.meteosource.com/api/v1/free/point?lat=${TASHKENT_LAT}&lon=${TASHKENT_LON}&sections=current&timezone=auto&language=en&units=metric&key=${METEOSOURCE_API_KEY}`,
        );
        const meteosourceData = await meteosourceResponse.json();
        if (meteosourceData?.current?.temperature !== undefined) {
          const tempSensorIndex = updatedData.findIndex(
            (d) => d.name === "Temperature Sensor",
          );
          if (tempSensorIndex !== -1) {
            updatedData[tempSensorIndex] = {
              ...updatedData[tempSensorIndex],
              temperature: Math.round(meteosourceData.current.temperature),
            };
            hasChanged = true;
          }
          const humiditySensorIndex = updatedData.findIndex(
            (d) => d.name === "Humidity Sensor",
          );
          if (
            humiditySensorIndex !== -1 &&
            meteosourceData.current.humidity !== undefined
          ) {
            updatedData[humiditySensorIndex] = {
              ...updatedData[humiditySensorIndex],
              humidity: Math.round(meteosourceData.current.humidity),
            };
            hasChanged = true;
          }
        }
      } catch (error) {
        console.error("Error fetching Meteosource data:", error);
      }

      // Fetch Air Quality from OpenWeatherMap Air Pollution API
      try {
        const openweatherResponse = await fetch(
          `http://api.openweathermap.org/data/2.5/air_pollution?lat=${TASHKENT_LAT}&lon=${TASHKENT_LON}&appid=${OPENWEATHER_API_KEY}`,
        );
        const openweatherData = await openweatherResponse.json();
        if (openweatherData?.list?.length > 0) {
          const aqi = openweatherData.list[0].main.aqi;
          let airQualityStatus = "Unknown";
          switch (aqi) {
            case 1:
              airQualityStatus = "Good";
              break;
            case 2:
              airQualityStatus = "Fair";
              break;
            case 3:
              airQualityStatus = "Moderate";
              break;
            case 4:
              airQualityStatus = "Poor";
              break;
            case 5:
              airQualityStatus = "Very Poor";
              break;
            default:
              airQualityStatus = "Unknown";
          }

          const airQualitySensorIndex = updatedData.findIndex(
            (d) => d.name === "Air Quality Sensor",
          );
          if (airQualitySensorIndex !== -1) {
            updatedData[airQualitySensorIndex] = {
              ...updatedData[airQualitySensorIndex],
              airQuality: airQualityStatus,
            };
            hasChanged = true;
          }
        }
      } catch (error) {
        console.error(
          "Error fetching OpenWeatherMap Air Pollution data:",
          error,
        );
      }

      if (hasChanged) {
        setDeviceData(updatedData);
      }
    };

    fetchRealtimeData();
    const interval = setInterval(fetchRealtimeData, 300000); // Fetch weather/AQI every 5 mins
    return () => clearInterval(interval);
  }, [deviceData.length]);

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <DashboardPage data={deviceData} />;
      case "climate":
        return (
          <ClimatePage
            data={deviceData}
            climateDevices={climateDevices}
            onRefresh={fetchBackendDevices}
          />
        );
      case "lighting":
        return (
          <LightingPage devices={deviceData} onRefresh={fetchBackendDevices} />
        );
      case "security":
        return (
          <SecurityPage
            data={deviceData}
            devices={deviceData}
            cameras={cameras}
            setCurrentPage={setCurrentPage}
            onRefresh={fetchBackendDevices}
          />
        );
      case "analytics":
        return <AnalyticsPage />;
      case "devices":
        return (
          <DevicesPage data={deviceData} onRefresh={fetchBackendDevices} />
        );
      case "settings":
        return <SettingsPage />;
      case "automation":
        return (
          <AutomationPage
            rules={rules}
            setRules={setRules}
            setCurrentPage={setCurrentPage}
            setRuleToEdit={setRuleToEdit}
          />
        );
      case "notifications":
        return <NotificationsPage />;
      case "users":
        return <UsersPage />;
      case "cameras":
        return (
          <CamerasPage
            cameras={cameras}
            setCameras={setCameras}
            setCurrentPage={setCurrentPage}
          />
        );
      case "scenesRoutines":
        return <ScenesRoutinesPage />;
      case "guestAccess":
        return <GuestAccessPage />;
      case "createRule":
        return (
          <CreateRulePage
            rules={rules}
            setRules={setRules}
            setCurrentPage={setCurrentPage}
            ruleToEdit={ruleToEdit}
          />
        );
      default:
        return <DashboardPage data={deviceData} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          {/* AI Update Toast Notification */}
          {lastAiUpdate && (
            <div className="mb-4 bg-gradient-to-r from-indigo-500 to-purple-500 text-white p-4 rounded-xl shadow-lg flex items-center justify-between animate-in slide-in-from-top-2">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold">AI Command Executed</p>
                  <p className="text-sm opacity-90">
                    Devices updated at {lastAiUpdate.toLocaleTimeString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setLastAiUpdate(null)}
                className="text-white/80 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}
          {renderPage()}
        </div>
      </main>
      <SmartChat onCommandExecute={() => fetchBackendDevices(true)} />
    </div>
  );
}
