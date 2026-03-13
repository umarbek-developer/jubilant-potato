import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  Thermometer,
  Wind,
  Droplets,
  Snowflake,
  Sun,
  Power,
  CheckCircle,
  XCircle,
  BrainCircuit,
  Sparkles,
  RefreshCcw,
  Zap,
  Clock,
  ShieldAlert,
} from "lucide-react";

const DEVICES_API = "http://127.0.0.1:8000/api/climate/devices/";
const READINGS_API = "http://127.0.0.1:8000/api/climate/readings/";
const OPTIMIZE_API = "http://127.0.0.1:8000/api/climate/readings/optimize/";
const SCENES_API = "http://127.0.0.1:8000/api/climate/devices/scenes/";
const SETTINGS_API = "http://127.0.0.1:8000/api/climate/settings/";

const climateModes = [
  { id: "cool", name: "Cooling", icon: Snowflake, color: "blue" },
  { id: "heat", name: "Heating", icon: Sun, color: "orange" },
  { id: "eco", name: "Eco Mode", icon: Zap, color: "green" },
  { id: "auto", name: "Auto AI", icon: BrainCircuit, color: "purple" },
];

// Detects mouse entry direction and flips accordingly
const DirectionalFlipCard = ({
  stat,
  flipTransform,
  backFaceTransform,
  getDirection,
}) => {
  const innerRef = React.useRef(null);
  const [flipped, setFlipped] = React.useState(false);
  const [dir, setDir] = React.useState("left");

  const handleEnter = (e) => {
    const d = getDirection(e);
    setDir(d);
    setFlipped(true);
  };
  const handleLeave = () => setFlipped(false);

  const innerTransform = flipped ? flipTransform(dir) : "none";
  const backTransform = backFaceTransform(dir);

  return (
    <div
      className="dfc-wrap shadow-lg rounded-xl cursor-pointer"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <div
        ref={innerRef}
        className="dfc-inner"
        style={{ transform: innerTransform }}
      >
        {/* Front */}
        <div
          className={`dfc-front bg-gradient-to-br ${stat.from} ${stat.to} text-white justify-between`}
        >
          <div>
            <p className={`${stat.textLight} text-sm`}>{stat.label}</p>
            <p className="text-3xl font-bold">{stat.value}</p>
          </div>
          <stat.Icon size={40} className="opacity-80" />
        </div>
        {/* Back */}
        <div
          className={`dfc-back bg-gradient-to-br ${stat.tipBg} text-white flex-col justify-center`}
          style={{
            transform: backTransform,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <p className="text-xs font-semibold uppercase tracking-wider opacity-70 mb-2">
            {stat.label} Tip
          </p>
          <p className="text-sm font-medium leading-snug">{stat.tip}</p>
        </div>
      </div>
    </div>
  );
};

const ClimatePage = ({
  data: initialDevices,
  climateDevices: propClimateDevices,
  onRefresh,
}) => {
  const [climateDevices, setClimateDevices] = useState([]);
  const [readings, setReadings] = useState([]);
  const [userSettings, setUserSettings] = useState(null);
  const [targetTemp, setTargetTemp] = useState(22);
  const [mode, setMode] = useState("auto");
  const [fanSpeed, setFanSpeed] = useState("auto");
  const [ecoModeEnabled, setEcoModeEnabled] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState("success");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState(null);
  const [isGeneratingScenes, setIsGeneratingScenes] = useState(false);
  const [aiScenes, setAiScenes] = useState(null);

  // Sync targetTemp with climate devices when they load
  useEffect(() => {
    if (climateDevices && climateDevices.length > 0) {
      // Get the average target temperature from all climate devices
      const avgTemp =
        climateDevices.reduce(
          (acc, d) => acc + (d.target_temperature || 22),
          0,
        ) / climateDevices.length;
      setTargetTemp(Math.round(avgTemp));
    }
  }, [climateDevices]);

  const fetchClimateData = useCallback(async () => {
    try {
      const [devRes, readRes, setRes] = await Promise.all([
        axios.get(DEVICES_API),
        axios.get(READINGS_API),
        axios.get(SETTINGS_API),
      ]);
      // Use climateDevices from props (updated by AI) if available
      if (propClimateDevices && propClimateDevices.length > 0) {
        setClimateDevices(propClimateDevices);
      } else {
        setClimateDevices(devRes.data);
      }
      setReadings(readRes.data);
      if (setRes.data.length > 0) {
        setUserSettings(setRes.data[0]);
      }
    } catch (error) {
      console.error("Error fetching climate data:", error);
    }
  }, [propClimateDevices]);

  useEffect(() => {
    fetchClimateData();
  }, [fetchClimateData]);

  const handleOptimize = async () => {
    setIsOptimizing(true);
    try {
      const resp = await axios.post(OPTIMIZE_API);
      setOptimizationResult(resp.data);
      setAlertType("success");
      setAlertMessage("AI Climate Optimization Complete!");
      setShowAlert(true);
      setTimeout(() => setShowAlert(false), 3000);
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error("Optimization failed:", error);
      setAlertType("error");
      setAlertMessage("Optimization failed. Please try again.");
      setShowAlert(true);
      setTimeout(() => setShowAlert(false), 3000);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleGenerateScenes = async () => {
    setIsGeneratingScenes(true);
    try {
      const resp = await axios.post(SCENES_API);
      setAiScenes(resp.data);
      setAlertMessage("AI Climate Scenes Generated!");
      setAlertType("success");
      setShowAlert(true);
      setTimeout(() => setShowAlert(false), 3000);
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error("Scene generation failed:", error);
    } finally {
      setIsGeneratingScenes(false);
    }
  };

  const toggleDevice = async (id, currentStatus) => {
    try {
      await axios.patch(`${DEVICES_API}${id}/`, { status: !currentStatus });
      fetchClimateData();
    } catch (error) {
      console.error("Toggle failed:", error);
    }
  };

  const updateTargetTemperature = async (temp) => {
    try {
      // Update all climate devices with new target temperature
      await Promise.all(
        climateDevices.map((device) =>
          axios.patch(`${DEVICES_API}${device.id}/`, {
            target_temperature: temp,
          }),
        ),
      );
      setTargetTemp(temp);
      fetchClimateData();
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error("Temperature update failed:", error);
    }
  };

  const handleModeChange = (newMode) => {
    setMode(newMode);
    switch (newMode) {
      case "cool":
        setTargetTemp(18);
        break;
      case "heat":
        setTargetTemp(24);
        break;
      case "auto":
        setTargetTemp(22);
        break;
      default:
        break;
    }
  };

  const latestReading =
    readings.length > 0
      ? readings[readings.length - 1]
      : { temperature: 24, humidity: 48 };

  const rooms = [
    {
      name: "Living Room",
      temp: latestReading.temperature,
      humidity: latestReading.humidity,
      status: "cooling",
    },
    { name: "Bedroom", temp: 21, humidity: 50, status: "optimal" },
    { name: "Kitchen", temp: 25, humidity: 55, status: "heating" },
    { name: "Bathroom", temp: 23, humidity: 60, status: "optimal" },
  ];

  const modeColorMap = {
    cool: {
      bg: "bg-blue-500 hover:bg-blue-600",
      active: "bg-blue-500",
      light: "bg-blue-100",
      text: "text-blue-600",
      border: "border-blue-200",
    },
    heat: {
      bg: "bg-orange-500 hover:bg-orange-600",
      active: "bg-orange-500",
      light: "bg-orange-100",
      text: "text-orange-600",
      border: "border-orange-200",
    },
    eco: {
      bg: "bg-green-500 hover:bg-green-600",
      active: "bg-green-500",
      light: "bg-green-100",
      text: "text-green-600",
      border: "border-green-200",
    },
    auto: {
      bg: "bg-purple-500 hover:bg-purple-600",
      active: "bg-purple-500",
      light: "bg-purple-100",
      text: "text-purple-600",
      border: "border-purple-200",
    },
  };

  return (
    <div className="p-6">
      {/* Alert */}
      {showAlert && (
        <div
          className={`fixed top-6 right-6 flex items-center gap-3 p-4 rounded-xl shadow-lg z-50 ${alertType === "success" ? "bg-green-500" : "bg-red-500"} text-white`}
        >
          {alertType === "success" ? (
            <CheckCircle size={20} />
          ) : (
            <XCircle size={20} />
          )}
          <span className="font-semibold">{alertMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold text-gray-800">Climate Control</h2>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchClimateData}
            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
            title="Refresh"
          >
            <RefreshCcw size={20} />
          </button>
          <button
            onClick={handleOptimize}
            disabled={isOptimizing}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition shadow-md font-semibold"
          >
            <BrainCircuit
              size={18}
              className={isOptimizing ? "animate-spin" : ""}
            />
            {isOptimizing ? "Optimizing..." : "AI Optimization"}
          </button>
          <button
            onClick={handleGenerateScenes}
            disabled={isGeneratingScenes}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition shadow-md font-semibold"
          >
            <Sparkles
              size={18}
              className={isGeneratingScenes ? "animate-bounce" : ""}
            />
            {isGeneratingScenes ? "Generating..." : "Smart Scenes"}
          </button>
        </div>
      </div>

      {/* Stats Overview - Directional Flip Cards */}
      <style>{`
        .dfc-wrap { perspective: 1200px; height: 120px; }
        .dfc-inner {
          position: relative; width: 100%; height: 100%;
          transform-style: preserve-3d;
          transition: transform 1.4s cubic-bezier(0.23, 1, 0.32, 1);
        }
        .dfc-front, .dfc-back {
          position: absolute; inset: 0;
          -webkit-backface-visibility: hidden; backface-visibility: hidden;
          border-radius: 0.75rem;
          padding: 1.25rem;
          display: flex; align-items: center;
        }
      `}</style>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: "Current Temp",
            value: `${latestReading.temperature}°C`,
            Icon: Thermometer,
            from: "from-blue-500",
            to: "to-blue-600",
            textLight: "text-blue-100",
            tip: "💡 Ideal home temp is 20–22°C. Adjust your target to save energy.",
            tipBg: "from-blue-600 to-blue-700",
          },
          {
            label: "Humidity",
            value: `${latestReading.humidity}%`,
            Icon: Droplets,
            from: "from-cyan-500",
            to: "to-cyan-600",
            textLight: "text-cyan-100",
            tip: "💧 40–60% humidity is optimal. High humidity increases discomfort and mold risk.",
            tipBg: "from-cyan-600 to-cyan-700",
          },
          {
            label: "Auto-Learn",
            value: userSettings?.auto_learn_enabled ? "ON" : "OFF",
            Icon: Sparkles,
            from: "from-purple-500",
            to: "to-purple-600",
            textLight: "text-purple-100",
            tip: "🤖 AI Auto-Learn studies your routine and automatically adjusts temperature to your preferences.",
            tipBg: "from-purple-600 to-purple-700",
          },
          {
            label: "Active Units",
            value: climateDevices.filter((d) => d.status).length,
            Icon: Snowflake,
            from: "from-green-500",
            to: "to-green-600",
            textLight: "text-green-100",
            tip: "❄️ Fewer active units during off-peak hours can cut your energy bill by up to 20%.",
            tipBg: "from-green-600 to-green-700",
          },
        ].map((stat, i) => {
          const getDirection = (e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            if (Math.abs(x) > Math.abs(y)) {
              return x > 0 ? "right" : "left";
            }
            return y > 0 ? "bottom" : "top";
          };
          const flipTransform = (dir) => {
            if (dir === "left") return "rotateY(180deg)";
            if (dir === "right") return "rotateY(-180deg)";
            if (dir === "top") return "rotateX(-180deg)";
            if (dir === "bottom") return "rotateX(180deg)";
            return "rotateY(180deg)";
          };
          const backFaceTransform = (dir) => {
            if (dir === "left") return "rotateY(-180deg)";
            if (dir === "right") return "rotateY(180deg)";
            if (dir === "top") return "rotateX(180deg)";
            if (dir === "bottom") return "rotateX(-180deg)";
            return "rotateY(-180deg)";
          };

          return (
            <DirectionalFlipCard
              key={i}
              stat={stat}
              flipTransform={flipTransform}
              backFaceTransform={backFaceTransform}
              getDirection={getDirection}
            />
          );
        })}
      </div>

      {/* Master Control + Mode Selection */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Temperature Control */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">
            Temperature Control
          </h3>
          <div className="flex flex-col items-center">
            <p className="text-gray-500 text-sm mb-2">Target Temperature</p>
            <p className="text-6xl font-bold text-blue-600 mb-4">
              {targetTemp}°C
            </p>
            <div className="flex items-center gap-6 mb-4">
              <button
                onClick={() =>
                  updateTargetTemperature(Math.max(16, targetTemp - 1))
                }
                className="w-12 h-12 rounded-full bg-gray-100 hover:bg-blue-100 hover:text-blue-600 text-2xl font-bold transition flex items-center justify-center"
              >
                −
              </button>
              <span className="text-sm text-gray-400">16°C – 30°C</span>
              <button
                onClick={() =>
                  updateTargetTemperature(Math.min(30, targetTemp + 1))
                }
                className="w-12 h-12 rounded-full bg-gray-100 hover:bg-orange-100 hover:text-orange-500 text-2xl font-bold transition flex items-center justify-center"
              >
                +
              </button>
            </div>
            <input
              type="range"
              min="16"
              max="30"
              value={targetTemp}
              onChange={(e) => updateTargetTemperature(Number(e.target.value))}
              className="w-full"
              style={{
                background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((targetTemp - 16) / 14) * 100}%, #e5e7eb ${((targetTemp - 16) / 14) * 100}%, #e5e7eb 100%)`,
              }}
            />
          </div>
        </div>

        {/* Mode Selection */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">
            Mode Selection
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {climateModes.map((cMode) => {
              const colors = modeColorMap[cMode.id];
              const isActive = mode === cMode.id;
              return (
                <button
                  key={cMode.id}
                  onClick={() => handleModeChange(cMode.id)}
                  className={`p-4 rounded-xl border-2 transition flex flex-col items-center gap-2 ${
                    isActive
                      ? `${colors.light} ${colors.border} ${colors.text}`
                      : "bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100"
                  }`}
                >
                  <cMode.icon size={24} />
                  <span className="text-sm font-semibold">{cMode.name}</span>
                  {isActive && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full text-white ${colors.active}`}
                    >
                      Active
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Fan & Eco Settings */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">
            System Settings
          </h3>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600 mb-2 block flex items-center gap-2">
                <Wind size={14} className="text-blue-500" /> Fan Speed
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: "low", label: "Low", bars: 1 },
                  { id: "medium", label: "Med", bars: 2 },
                  { id: "high", label: "High", bars: 3 },
                  { id: "auto", label: "Auto", bars: 4 },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setFanSpeed(opt.id)}
                    className={`flex flex-col items-center gap-1.5 py-3 px-1 rounded-xl border-2 transition-all ${
                      fanSpeed === opt.id
                        ? "bg-blue-50 border-blue-400 text-blue-600"
                        : "bg-gray-50 border-gray-200 text-gray-400 hover:bg-gray-100"
                    }`}
                  >
                    {/* Animated bars */}
                    <div className="flex items-end gap-[2px] h-5">
                      {[1, 2, 3, 4].map((b) => (
                        <div
                          key={b}
                          className={`w-1.5 rounded-sm transition-all ${
                            fanSpeed === opt.id && b <= opt.bars
                              ? "bg-blue-500"
                              : "bg-gray-300"
                          }`}
                          style={{ height: `${b * 4 + 4}px` }}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={() => setEcoModeEnabled(!ecoModeEnabled)}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                ecoModeEnabled
                  ? "bg-green-50 border-green-400 text-green-700"
                  : "bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100"
              }`}
            >
              <div
                className={`p-2.5 rounded-xl transition-colors ${ecoModeEnabled ? "bg-green-500" : "bg-gray-200"}`}
              >
                <Zap
                  size={20}
                  className={ecoModeEnabled ? "text-white" : "text-gray-400"}
                />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm">Eco Mode</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {ecoModeEnabled
                    ? "🌿 Saving energy now"
                    : "Running at peak power"}
                </p>
              </div>
              <div
                className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0 ${ecoModeEnabled ? "bg-green-500" : "bg-gray-300"}`}
              >
                <div
                  className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-300 ${ecoModeEnabled ? "translate-x-6" : "translate-x-0"}`}
                />
              </div>
            </button>
            <button className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition">
              Sync All Units
            </button>
          </div>
        </div>
      </div>

      {/* AI Optimization Result */}
      {optimizationResult && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6 border-l-4 border-indigo-500">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <BrainCircuit className="text-indigo-600" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-800">
                  AI Climate Strategy
                </h3>
                <p className="text-sm text-gray-500">
                  Energy Optimized Schedule
                </p>
              </div>
            </div>
            <button
              onClick={() => setOptimizationResult(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              <XCircle size={20} />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4 mb-4">
            {[
              {
                label: "Energy Saving",
                val: optimizationResult.energy_savings_estimate,
                color: "text-green-600",
                bg: "bg-green-50",
              },
              {
                label: "Comfort Score",
                val: `${optimizationResult.comfort_score}/10`,
                color: "text-blue-600",
                bg: "bg-blue-50",
              },
              {
                label: "AI Confidence",
                val: "98%",
                color: "text-purple-600",
                bg: "bg-purple-50",
              },
            ].map((item, i) => (
              <div key={i} className={`${item.bg} p-4 rounded-lg`}>
                <p className="text-xs text-gray-500 uppercase font-medium mb-1">
                  {item.label}
                </p>
                <p className={`text-2xl font-bold ${item.color}`}>{item.val}</p>
              </div>
            ))}
          </div>
          {optimizationResult.schedule && (
            <div>
              <p className="text-sm font-medium text-gray-600 mb-3 flex items-center gap-2">
                <Zap size={14} className="text-indigo-500" /> Daily Schedule
              </p>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {optimizationResult.schedule.map((slot, i) => (
                  <div
                    key={i}
                    className="flex-shrink-0 bg-gray-50 border border-gray-200 px-4 py-3 rounded-lg text-center min-w-[90px] hover:border-blue-300 transition"
                  >
                    <p className="text-xs text-gray-400 font-medium mb-1">
                      {slot.time}
                    </p>
                    <p className="text-xl font-bold text-gray-800">
                      {slot.target_temp}°
                    </p>
                    <p className="text-xs text-blue-500 font-semibold capitalize mt-1">
                      {slot.mode}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {optimizationResult.reasoning && (
            <p className="text-sm text-gray-600 italic mt-4 bg-gray-50 p-3 rounded-lg">
              "{optimizationResult.reasoning}"
            </p>
          )}
        </div>
      )}

      {/* AI Scenes Result */}
      {aiScenes && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6 border-l-4 border-blue-500">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Sparkles className="text-blue-600" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-800">
                  Smart AI Scenes
                </h3>
                <p className="text-sm text-gray-500">Environment Presets</p>
              </div>
            </div>
            <button
              onClick={() => setAiScenes(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              <XCircle size={20} />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(aiScenes.scenes || {})
              .slice(0, 4)
              .map(([name, config], i) => (
                <div
                  key={i}
                  className="bg-gray-50 border border-gray-200 p-4 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition cursor-pointer"
                >
                  <h4 className="font-semibold text-gray-800 mb-1">{name}</h4>
                  <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                    {config.rationale}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-sm font-bold text-blue-600">
                      <Thermometer size={14} />
                      {config.target_temperature}°C
                    </div>
                    <div className="p-1.5 bg-blue-100 rounded-lg text-blue-600 hover:bg-blue-500 hover:text-white transition">
                      <Power size={14} />
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Zone Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Room Zones */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">
            Zone Overview
          </h3>
          <div className="space-y-3">
            {rooms.map((room, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      room.status === "cooling"
                        ? "bg-blue-500"
                        : room.status === "heating"
                          ? "bg-orange-500"
                          : "bg-green-500"
                    }`}
                  />
                  <div>
                    <p className="font-medium text-gray-800">{room.name}</p>
                    <p className="text-xs text-gray-500 capitalize">
                      {room.status}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <Thermometer size={14} className="text-blue-500" />
                    <span className="font-bold text-gray-800">
                      {room.temp}°C
                    </span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Droplets size={14} className="text-cyan-500" />
                    {room.humidity}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Climate Devices */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">
            Climate Devices
          </h3>
          {climateDevices.length > 0 ? (
            <div className="space-y-3">
              {climateDevices.map((device) => (
                <div
                  key={device.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-full ${device.status ? "bg-blue-100" : "bg-gray-200"}`}
                    >
                      <Snowflake
                        className={
                          device.status ? "text-blue-600" : "text-gray-400"
                        }
                        size={18}
                      />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{device.name}</p>
                      <p className="text-xs text-gray-500">
                        {device.location || "Room"}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleDevice(device.id, device.status)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                      device.status
                        ? "bg-blue-500 hover:bg-blue-600 text-white"
                        : "bg-gray-200 hover:bg-gray-300 text-gray-600"
                    }`}
                  >
                    {device.status ? "ON" : "OFF"}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-gray-400">
              <Snowflake size={40} className="mx-auto mb-2 opacity-30" />
              <p>No climate devices found.</p>
            </div>
          )}
        </div>
      </div>

      {/* Tips Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 flex flex-col md:flex-row items-center gap-4">
        <div className="p-3 bg-yellow-100 rounded-xl">
          <Sun size={28} className="text-yellow-500" />
        </div>
        <div className="flex-1 text-center md:text-left">
          <h4 className="font-semibold text-gray-800 mb-1">
            Smart Living Tip 💡
          </h4>
          <p className="text-sm text-gray-600">
            Optimize your energy consumption by setting targets 2°C higher
            during peak summer hours. Using ceiling fans could reduce costs by{" "}
            <span className="text-blue-600 font-semibold">15% monthly</span>.
          </p>
        </div>
        <button className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition whitespace-nowrap">
          Learn More
        </button>
      </div>
    </div>
  );
};

export default ClimatePage;
