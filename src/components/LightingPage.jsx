import React, { useState, useEffect } from "react";
import axios from "axios";
import { Lightbulb, Sun, Sunset, Moon, Sunrise } from "lucide-react";

const API_URL = "http://127.0.0.1:8000/api/devices/";

const LightingPage = ({ devices: allDevices, onRefresh }) => {
  const [localDevices, setLocalDevices] = useState([]);

  useEffect(() => {
    setLocalDevices(allDevices || []);
  }, [allDevices]);

  const lightDevices = localDevices.filter((d) => String(d.type).toLowerCase() === "light");

  // Extract room from device name (e.g., "Living Room Light" -> "Living Room")
  const getRoomFromName = (name) => {
    const parts = name.split(" ");
    if (parts.length > 2 && parts[parts.length - 1].toLowerCase() === "light") {
      return parts.slice(0, -1).join(" ");
    }
    return "General";
  };

  const toggleDevice = async (id) => {
    const dev = localDevices.find((d) => d.id === id);
    if (!dev) return;

    const newStatus = !dev.status;
    const newValue = newStatus ? (dev.value || 50) : 0;

    // Optimistic UI update
    setLocalDevices((prev) => prev.map((d) => (d.id === id ? { ...d, status: newStatus, value: newValue } : d)));

    try {
      await axios.patch(`${API_URL}${id}/`, {
        status: newStatus,
        value: newValue,
      });
      onRefresh();
    } catch (err) {
      console.error("Lighting toggle failed:", err);
      // Revert on error
      setLocalDevices((prev) => prev.map((d) => (d.id === id ? { ...d, status: dev.status, value: dev.value } : d)));
    }
  };

  const updateBrightness = async (id, brightness) => {
    const brightnessValue = parseFloat(brightness) || 0;

    // Optimistic UI update
    setLocalDevices((prev) => prev.map((d) => (d.id === id ? { ...d, value: brightnessValue, status: brightnessValue > 0 } : d)));

    try {
      await axios.patch(`${API_URL}${id}/`, {
        value: brightnessValue,
        status: brightnessValue > 0,
      });
      onRefresh();
    } catch (err) {
      console.error("Brightness update failed:", err);
      // Could refetch on error
    }
  };

  const setAllLights = async (status, brightness) => {
    // Optimistic update
    setLocalDevices((prev) => prev.map((d) => (String(d.type).toLowerCase() === "light" ? { ...d, status, value: typeof brightness === 'number' ? brightness : d.value } : d)));

    try {
      await Promise.all(
        lightDevices.map((d) => axios.patch(`${API_URL}${d.id}/`, { status, ...(typeof brightness === 'number' ? { value: brightness } : {}) })),
      );
      onRefresh();
    } catch (err) {
      console.error("Bulk light toggle failed:", err);
    }
  };

  const scenes = [
    { name: "Bright", icon: Sun, brightness: 100, color: "yellow" },
    { name: "Relaxed", icon: Sunset, brightness: 50, color: "orange" },
    { name: "Night", icon: Moon, brightness: 25, color: "blue" },
    { name: "Morning", icon: Sunrise, brightness: 75, color: "pink" },
  ];

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Lighting Control</h2>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-500 text-sm">Total Lights</p>
          <p className="text-3xl font-bold mt-1">{lightDevices.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-500 text-sm">Lights On</p>
          <p className="text-3xl font-bold mt-1 text-green-500">
            {lightDevices.filter((d) => d.status).length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-500 text-sm">Avg Brightness</p>
          <p className="text-3xl font-bold mt-1">
            {lightDevices.length > 0
              ? Math.round(
                  lightDevices.reduce((acc, d) => acc + (d.value || 0), 0) /
                    lightDevices.length,
                )
              : 0}
            %
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-500 text-sm">Energy Used</p>
          <p className="text-3xl font-bold mt-1">2.4 kWh</p>
        </div>
      </div>

      {/* Quick Controls */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-xl font-semibold mb-4">Quick Controls</h3>
        <div className="flex space-x-4">
          <button
            onClick={() => setAllLights(true)}
            className="flex-1 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition"
          >
            All Lights ON
          </button>
          <button
            onClick={() => setAllLights(false)}
            className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition"
          >
            All Lights OFF
          </button>
        </div>
      </div>

      {/* Lighting Scenes */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-xl font-semibold mb-4">Lighting Scenes</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {scenes.map((scene, idx) => (
            <button
              key={idx}
              onClick={() => setAllLights(true, scene.brightness)}
              className="p-6 bg-gray-50 hover:bg-gray-100 rounded-lg transition flex flex-col items-center space-y-2"
            >
              <scene.icon className={`text-${scene.color}-500`} size={32} />
              <p className="font-medium">{scene.name}</p>
              <p className="text-sm text-gray-500">{scene.brightness}%</p>
            </button>
          ))}
        </div>
      </div>

      {/* Individual Light Controls */}
      <h3 className="text-xl font-semibold mb-4">Individual Light Controls</h3>
      {lightDevices.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
          <Lightbulb size={48} className="mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium">No lights found</p>
          <p className="text-sm mt-2">
            Add lights from the Devices page or use the AI assistant
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {lightDevices.map((device) => (
            <div key={device.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div
                    className={`p-3 rounded-full ${device.status ? "bg-yellow-100" : "bg-gray-100"}`}
                  >
                    <Lightbulb
                      className={
                        device.status ? "text-yellow-500" : "text-gray-400"
                      }
                      size={24}
                    />
                  </div>
                  <div>
                    <h4 className="font-semibold text-lg">{device.name}</h4>
                    <p className="text-sm text-gray-500 capitalize">
                      {getRoomFromName(device.name)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => toggleDevice(device.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    device.status
                      ? "bg-yellow-500 hover:bg-yellow-600 text-white"
                      : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                  }`}
                >
                  {device.status ? "ON" : "OFF"}
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Brightness</span>
                  <span className="text-sm font-medium text-gray-800">
                    {device.value || 0}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={device.value || 0}
                  onChange={(e) => updateBrightness(device.id, e.target.value)}
                  className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                  style={{
                    background: `linear-gradient(to right, #fbbf24 0%, #fbbf24 ${device.value || 0}%, #e5e7eb ${device.value || 0}%, #e5e7eb 100%)`,
                  }}
                />
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Off</span>
                  <span>50%</span>
                  <span>Max</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LightingPage;
