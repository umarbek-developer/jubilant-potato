import React, { useState } from 'react';

// Settings Page
const SettingsPage = () => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [autoLockEnabled, setAutoLockEnabled] = useState(true);
  const [energySavingEnabled, setEnergySavingEnabled] = useState(false);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Settings</h2>

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-xl font-semibold mb-4">General Settings</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Notifications</p>
                <p className="text-sm text-gray-600">Receive alerts for device events</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setNotificationsEnabled(true)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${notificationsEnabled ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                >
                  ON
                </button>
                <button
                  onClick={() => setNotificationsEnabled(false)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${!notificationsEnabled ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                >
                  OFF
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Auto-Lock Doors</p>
                <p className="text-sm text-gray-600">Automatically lock at night</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setAutoLockEnabled(true)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${autoLockEnabled ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                >
                  ON
                </button>
                <button
                  onClick={() => setAutoLockEnabled(false)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${!autoLockEnabled ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                >
                  OFF
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Energy Saving Mode</p>
                <p className="text-sm text-gray-600">Optimize power consumption</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setEnergySavingEnabled(true)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${energySavingEnabled ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                >
                  ON
                </button>
                <button
                  onClick={() => setEnergySavingEnabled(false)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${!energySavingEnabled ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                >
                  OFF
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-xl font-semibold mb-4">Account Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Username</label>
              <input
                type="text"
                defaultValue="user@example.com"
                className="w-full p-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Home Name</label>
              <input
                type="text"
                defaultValue="My Smart Home"
                className="w-full p-2 border rounded-lg"
              />
            </div>
            <button className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-semibold rounded-lg shadow-lg hover:from-blue-600 hover:to-blue-800 transition duration-300 ease-in-out transform hover:scale-105">
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
