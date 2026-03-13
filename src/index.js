// src/index.js
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

// Mock IoT Device Data Generator
const generateDeviceData = () => ({
  temperature: (20 + Math.random() * 10).toFixed(1),
  humidity: (40 + Math.random() * 30).toFixed(1),
  lights: Math.random() > 0.5,
  door: Math.random() > 0.7,
  motion: Math.random() > 0.8,
  power: (100 + Math.random() * 500).toFixed(0),
  water: (50 + Math.random() * 200).toFixed(0),
  airQuality: Math.floor(50 + Math.random() * 100)
});

export { generateDeviceData };

ReactDOM.createRoot(document.getElementById("root")).render(<App />);

