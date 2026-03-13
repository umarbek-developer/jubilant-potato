import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Pencil, Trash2, Plus, Server, RefreshCcw } from 'lucide-react';

// Injection of extra animations for premium buttons
const style = document.createElement('style');
style.textContent = `
  @keyframes spin-slow {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  .animate-spin-slow {
    animation: spin-slow 3s linear infinite;
  }
`;
document.head.appendChild(style);

const API_URL = 'http://127.0.0.1:8000/api/devices/';

const DeviceManager = () => {
  const [devices, setDevices] = useState([]);
  const [formData, setFormData] = useState({ name: '', type: '', status: false, value: 0.0 });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      const response = await axios.get(API_URL);
      setDevices(response.data);
    } catch (error) {
      console.error('Error fetching devices:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`${API_URL}${editingId}/`, formData);
      } else {
        await axios.post(API_URL, formData);
      }
      setFormData({ name: '', type: '', status: false, value: 0.0 });
      setEditingId(null);
      fetchDevices();
    } catch (error) {
      console.error('Error saving device:', error);
    }
  };

  const handleEdit = (device) => {
    setFormData(device);
    setEditingId(device.id);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}${id}/`);
      fetchDevices();
    } catch (error) {
      console.error('Error deleting device:', error);
    }
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-6 mt-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-indigo-500/20 p-2 rounded-lg">
          <Server className="w-6 h-6 text-indigo-400" />
        </div>
        <h2 className="text-xl font-semibold text-slate-100">Device Manager</h2>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <input
          type="text"
          name="name"
          placeholder="Device Name"
          value={formData.name}
          onChange={handleChange}
          className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
          required
        />
        <input
          type="text"
          name="type"
          placeholder="Device Type"
          value={formData.type}
          onChange={handleChange}
          className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
          required
        />
        <input
          type="number"
          name="value"
          placeholder="Value"
          step="0.1"
          value={formData.value}
          onChange={handleChange}
          className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
        />
        <label className="flex items-center space-x-2 text-slate-300">
          <input
            type="checkbox"
            name="status"
            checked={formData.status}
            onChange={handleChange}
            className="w-4 h-4 rounded text-indigo-500 focus:ring-indigo-500 bg-slate-900 border-slate-700"
          />
          <span>Active</span>
        </label>
        <button
          type="submit"
          className="group relative flex items-center justify-center gap-3 overflow-hidden rounded-xl bg-slate-950 px-8 py-3 font-bold text-white transition-all hover:shadow-[0_0_40px_8px_rgba(99,102,241,0.4)] active:scale-95"
        >
          {/* Animated background layers */}
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 opacity-80 transition-opacity group-hover:opacity-100" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.2),transparent_50%)] translate-y-full transition-transform duration-500 group-hover:translate-y-0" />
          
          <div className="relative flex items-center gap-2">
            {editingId ? (
              <RefreshCcw className="h-5 w-5 animate-spin-slow" />
            ) : (
              <div className="relative">
                <Plus className="h-5 w-5 transition-transform group-hover:rotate-90" />
                <div className="absolute inset-0 h-5 w-5 animate-ping rounded-full bg-white opacity-20" />
              </div>
            )}
            <span className="tracking-wide">
              {editingId ? 'Update Device' : 'Add New Device'}
            </span>
          </div>
          
          {/* Bottom highlight */}
          <div className="absolute bottom-0 left-0 h-[2px] w-full bg-gradient-to-r from-transparent via-indigo-300 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        </button>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-700 text-sm text-slate-400">
              <th className="pb-3 font-semibold">Name</th>
              <th className="pb-3 font-semibold">Type</th>
              <th className="pb-3 font-semibold">Status</th>
              <th className="pb-3 font-semibold">Value</th>
              <th className="pb-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {devices.map((device) => (
              <tr key={device.id} className="border-b border-slate-700/50 hover:bg-slate-700/20">
                <td className="py-4 text-slate-200">{device.name}</td>
                <td className="py-4 text-slate-400">{device.type}</td>
                <td className="py-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    device.status ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                  }`}>
                    {device.status ? 'Active' : 'Offline'}
                  </span>
                </td>
                <td className="py-4 text-slate-200">{device.value}</td>
                <td className="py-4 flex justify-end gap-2">
                  <button
                    onClick={() => handleEdit(device)}
                    className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(device.id)}
                    className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-400/10 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {devices.length === 0 && (
              <tr>
                <td colSpan="5" className="py-8 text-center text-slate-500">
                  No devices found. Add one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DeviceManager;
