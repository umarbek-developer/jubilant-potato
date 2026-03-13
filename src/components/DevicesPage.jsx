import React, { useState } from "react";
import axios from "axios";

const API_URL = "http://127.0.0.1:8000/api/devices/";

// Devices Page
const DevicesPage = ({ data: devices, onRefresh }) => {
  const [showAddDeviceModal, setShowAddDeviceModal] = useState(false);
  const [selectedDevices, setSelectedDevices] = useState([]);

  const handleRemoveDevice = async (id) => {
    try {
      await axios.delete(`${API_URL}${id}/`);
      onRefresh();
    } catch (err) {
      console.error("Error removing device:", err);
    }
  };

  const handleConfigureDevice = async (id) => {
    const device = devices.find((d) => d.id === id);
    if (!device) return;
    try {
      await axios.patch(`${API_URL}${id}/`, { status: !device.status });
      onRefresh();
    } catch (err) {
      console.error("Error configuring device:", err);
    }
  };

  const addNewDevice = async (newDevice) => {
    try {
      await axios.post(API_URL, newDevice);
      onRefresh();
    } catch (err) {
      console.error("Error adding device:", err);
    }
  };

  const handleSelectDevice = (id) => {
    setSelectedDevices((prevSelected) => {
      if (prevSelected.includes(id)) {
        return prevSelected.filter((selectedId) => selectedId !== id);
      } else {
        return [...prevSelected, id];
      }
    });
  };

  const handleSelectAllDevices = () => {
    if (selectedDevices.length === devices.length && devices.length > 0) {
      setSelectedDevices([]);
    } else {
      setSelectedDevices(devices.map((device) => device.id));
    }
  };

  const handleBulkRemove = async () => {
    try {
      await Promise.all(
        selectedDevices.map((id) => axios.delete(`${API_URL}${id}/`)),
      );
      setSelectedDevices([]);
      onRefresh();
    } catch (err) {
      console.error("Bulk remove failed:", err);
    }
  };

  const handleBulkConfigure = async () => {
    try {
      await Promise.all(
        selectedDevices.map((id) => {
          const dev = devices.find((d) => d.id === id);
          return axios.patch(`${API_URL}${id}/`, { status: !dev?.status });
        }),
      );
      setSelectedDevices([]);
      onRefresh();
    } catch (err) {
      console.error("Bulk configure failed:", err);
    }
  };

  return (
    <>
      <div className="space-y-6">
        <h2 className="text-3xl font-bold text-gray-800">Connected Devices</h2>
        <div className="flex items-center space-x-4 mb-4">
          <button
            onClick={() => setShowAddDeviceModal(true)}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition duration-300 ease-in-out flex items-center justify-center space-x-2"
          >
            + Add New Device
          </button>
          {selectedDevices.length > 0 && (
            <div className="flex space-x-2">
              <button
                onClick={handleBulkRemove}
                className="px-4 py-2 bg-red-600 text-white rounded-lg shadow-md hover:bg-red-700 transition duration-300 ease-in-out"
              >
                Delete Selected ({selectedDevices.length})
              </button>
              <button
                onClick={handleBulkConfigure}
                className="px-4 py-2 bg-yellow-500 text-white rounded-lg shadow-md hover:bg-yellow-600 transition duration-300 ease-in-out"
              >
                Configure Selected ({selectedDevices.length})
              </button>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    checked={
                      selectedDevices.length === devices.length &&
                      devices.length > 0
                    }
                    onChange={handleSelectAllDevices}
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Device
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Battery
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {devices.map((device) => (
                <tr
                  key={device.id}
                  className="hover:bg-blue-50 transition duration-150 ease-in-out"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      checked={selectedDevices.includes(device.id)}
                      onChange={() => handleSelectDevice(device.id)}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                    {device.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap capitalize text-gray-700">
                    {device.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        device.status
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {device.status ? "online" : "offline"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                    {device.battery}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleConfigureDevice(device.id)}
                      className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-semibold rounded-md shadow-md hover:from-blue-600 hover:to-blue-800 transition duration-300 ease-in-out transform hover:scale-105 mr-3"
                    >
                      Configure
                    </button>
                    <button
                      onClick={() => handleRemoveDevice(device.id)}
                      className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-700 text-white font-semibold rounded-md shadow-md hover:from-red-600 hover:to-red-800 transition duration-300 ease-in-out transform hover:scale-105"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Add New Device Modal */}
      {showAddDeviceModal && (
        <AddDeviceModal
          onClose={() => setShowAddDeviceModal(false)}
          onAddDevice={addNewDevice}
        />
      )}
    </>
  );
};

const AddDeviceModal = ({ onClose, onAddDevice }) => {
  const [deviceName, setDeviceName] = useState("");
  const [deviceType, setDeviceType] = useState("");
  const [deviceStatus, setDeviceStatus] = useState("online");
  const [deviceBattery, setDeviceBattery] = useState("AC");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (deviceName && deviceType) {
      onAddDevice({
        name: deviceName,
        type: deviceType,
        status: deviceStatus === "online",
        value: 0.0,
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-auto relative">
        <h3 className="text-2xl font-bold mb-6 text-gray-800">
          Add New Device
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Device Name
            </label>
            <input
              type="text"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Device Type
            </label>
            <input
              type="text"
              value={deviceType}
              onChange={(e) => setDeviceType(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={deviceStatus}
              onChange={(e) => setDeviceStatus(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
            >
              <option value="online">Online</option>
              <option value="offline">Offline</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Battery
            </label>
            <input
              type="text"
              value={deviceBattery}
              onChange={(e) => setDeviceBattery(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
            />
          </div>
          <div className="flex justify-end space-x-3 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-medium transition duration-200 ease-in-out"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition duration-200 ease-in-out"
            >
              Add Device
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DevicesPage;
