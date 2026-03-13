import React from "react";
import {
  Thermometer,
  Droplets,
  Zap,
  Wind,
  Lightbulb,
  Lock,
  Bell,
} from "lucide-react";
import DeviceManager from "./DeviceManager";

const DashboardPage = ({ data }) => {
  const getSensorValue = (sensorName, property) => {
    const sensor = data.find(d => d.name === sensorName);
    return sensor ? sensor[property] : "N/A";
  };

  const temperature = getSensorValue("Temperature Sensor", "temperature");
  const humidity = getSensorValue("Humidity Sensor", "humidity");
  const power = getSensorValue("Power Sensor", "power");
  const airQuality = getSensorValue("Air Quality Sensor", "airQuality");

  const handleQuickAction = (actionName) => {
    alert(`${actionName} action triggered!`);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Dashboard Overview</h2>
      
      <DeviceManager />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Temperature</p>
              <p className="text-3xl font-bold">{temperature}°C</p>
            </div>
            <Thermometer size={40} className="opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Humidity</p>
              <p className="text-3xl font-bold">{humidity}%</p>
            </div>
            <Droplets size={40} className="opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 text-sm">Power Usage</p>
              <p className="text-3xl font-bold">{power}W</p>
            </div>
            <Zap size={40} className="opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Air Quality</p>
              <p className="text-3xl font-bold">{airQuality}</p>
            </div>
            <Wind size={40} className="opacity-80" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-xl font-semibold mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button
              onClick={() => handleQuickAction("Toggle All Lights")}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-lg flex items-center justify-center gap-2"
            >
              <Lightbulb size={20} />
              Toggle All Lights
            </button>
            <button
              onClick={() => handleQuickAction("Lock All Doors")}
              className="w-full bg-gray-500 hover:bg-gray-600 text-white p-3 rounded-lg flex items-center justify-center gap-2"
            >
              <Lock size={20} />
              Lock All Doors
            </button>
            <button
              onClick={() => handleQuickAction("Set Comfort Mode")}
              className="w-full bg-green-500 hover:bg-green-600 text-white p-3 rounded-lg flex items-center justify-center gap-2"
            >
              <Thermometer size={20} />
              Set Comfort Mode
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-xl font-semibold mb-4">Recent Alerts</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
              <Bell size={20} className="text-yellow-600 mt-1" />
              <div>
                <p className="font-medium text-gray-800">High Temperature</p>
                <p className="text-sm text-gray-600">
                  Living room exceeded 28°C
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
              <Bell size={20} className="text-blue-600 mt-1" />
              <div>
                <p className="font-medium text-gray-800">Motion Detected</p>
                <p className="text-sm text-gray-600">Front door camera active</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
