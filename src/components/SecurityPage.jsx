import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Camera, Lock, Activity, AlertTriangle, Shield, XCircle, BrainCircuit, RefreshCcw } from 'lucide-react';

const EVENTS_API = 'http://127.0.0.1:8000/api/security/events/';
const ANALYZE_API = 'http://127.0.0.1:8000/api/security/events/analyze/';

const SecurityPage = ({ devices, cameras, setCurrentPage, onRefresh }) => {
  const API_URL = 'http://127.0.0.1:8000/api/devices/';
  const [systemArmed, setSystemArmed] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isEventDetailsModalOpen, setIsEventDetailsModalOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  
  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await axios.get(EVENTS_API);
      setEvents(response.data);
    } catch (error) {
      console.error('Error fetching security events:', error);
    }
  };

  const handleAiAnalyze = async () => {
    if (events.length === 0) return;
    setIsAnalyzing(true);
    try {
      const response = await axios.post(ANALYZE_API, { events: events.slice(0, 10) });
      setAiAnalysis(response.data);
    } catch (error) {
      console.error('AI Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };
  
  const securityDevices = devices.filter(d => d.type === 'security');

  const openEventDetailsModal = (event) => {
    setSelectedEvent(event);
    setIsEventDetailsModalOpen(true);
  };

  const closeEventDetailsModal = () => {
    setIsEventDetailsModalOpen(false);
    setSelectedEvent(null);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold">Security Center</h2>
        <div className="flex items-center space-x-3">
          <Shield className={systemArmed ? 'text-green-500' : 'text-gray-400'} size={32} />
          <button
            onClick={() => setSystemArmed(!systemArmed)}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              systemArmed 
                ? 'bg-green-500 hover:bg-green-600 text-white' 
                : 'bg-red-500 hover:bg-red-600 text-white'
            }`}
          >
            {systemArmed ? 'System Armed' : 'System Disarmed'}
          </button>
        </div>
      </div>

      {/* Security Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Active Cameras</p>
              <p className="text-3xl font-bold mt-1">{cameras.filter(c => c.status === 'active').length}</p>
            </div>
            <Camera className="text-blue-500" size={40} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Locks Secured</p>
              <p className="text-3xl font-bold mt-1">{securityDevices.filter(d => d.type === 'security' && d.status === 'online').length}</p>
            </div>
            <Lock className="text-green-500" size={40} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Today's Events</p>
              <p className="text-3xl font-bold mt-1">{events.length}</p>
            </div>
            <Activity className="text-orange-500" size={40} />
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Camera Feeds */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4 flex items-center">
            <Camera className="mr-2" /> Camera Feeds
          </h3>
          <div className="space-y-3">
            {cameras.map(camera => (
              <div key={camera.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${camera.status === 'active' ? 'bg-green-100' : 'bg-gray-200'}`}>
                    <Camera className={camera.status === 'active' ? 'text-green-600' : 'text-gray-400'} size={20} />
                  </div>
                  <div>
                    <p className="font-medium">{camera.name}</p>
                    <p className="text-sm text-gray-500">{camera.location}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  {camera.recording && (
                    <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full flex items-center">
                      <span className="w-2 h-2 bg-red-600 rounded-full mr-1 animate-pulse"></span>
                      REC
                    </span>
                  )}
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${camera.status === 'active' ? 'bg-green-500' : 'bg-gray-400'}`} />
                    <span className="text-sm capitalize">{camera.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button 
            onClick={() => setCurrentPage("cameras")}
            className="w-full mt-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            View All Cameras
          </button>
        </div>

        {/* Access Control & Security Devices */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4 flex items-center">
            <Lock className="mr-2" /> Access Control & Locks
          </h3>
          <div className="space-y-3 mb-4">
            {securityDevices.map(device => (
              <div key={device.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${device.status ? 'bg-green-100' : 'bg-red-100'}`}>
                    <Lock className={device.status ? 'text-green-600' : 'text-red-600'} size={20} />
                  </div>
                  <div>
                    <p className="font-medium">{device.name}</p>
                    <p className="text-sm text-gray-500">{device.room || 'Security'}</p>
                  </div>
                </div>
                <button
                  onClick={async () => {
                    try {
                      await axios.patch(`${API_URL}${device.id}/`, { status: !device.status });
                      if (onRefresh) onRefresh();
                    } catch (err) {
                      console.error("Lock toggle failed:", err);
                    }
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    device.status 
                      ? 'bg-green-500 hover:bg-green-600 text-white' 
                      : 'bg-red-500 hover:bg-red-600 text-white'
                  }`}
                >
                  {device.status ? 'Locked' : 'Unlocked'}
                </button>
              </div>
            ))}
          </div>
          <div className="space-y-3">
            <button className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              View Access Log
            </button>
            <button className="w-full py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
              Manage Permissions
            </button>
          </div>
        </div>
      </div>

      {/* Recent Security Events */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Recent Security Events</h3>
          <div className="flex gap-2">
            <button 
              onClick={fetchEvents}
              className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
              title="Refresh Events"
            >
              <RefreshCcw size={20} />
            </button>
            <button 
              onClick={handleAiAnalyze}
              disabled={isAnalyzing || events.length === 0}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition shadow-md"
            >
              <BrainCircuit size={20} />
              {isAnalyzing ? 'Analyzing...' : 'AI Threat Assessment'}
            </button>
          </div>
        </div>

        {aiAnalysis && (
          <div className={`mb-6 p-4 rounded-xl border-2 animate-in fade-in slide-in-from-top-2 ${
            aiAnalysis.classification === 'threat' ? 'bg-rose-50 border-rose-200' :
            aiAnalysis.classification === 'suspicious' ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200'
          }`}>
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <BrainCircuit className={
                  aiAnalysis.classification === 'threat' ? 'text-rose-600' :
                  aiAnalysis.classification === 'suspicious' ? 'text-amber-600' : 'text-emerald-600'
                } />
                <span className="font-bold uppercase tracking-wider text-sm">Gemini AI Conclusion</span>
              </div>
              <button onClick={() => setAiAnalysis(null)} className="text-gray-400 hover:text-gray-600">
                <XCircle size={18} />
              </button>
            </div>
            <p className="text-gray-800 font-medium mb-1">Status: <span className="capitalize">{aiAnalysis.classification}</span> ({Math.round(aiAnalysis.confidence_score * 100)}% confidence)</p>
            <p className="text-gray-700 text-sm mb-3 italic">"{aiAnalysis.reasoning}"</p>
            <div className={`text-sm font-semibold p-2 rounded-lg ${
              aiAnalysis.classification === 'threat' ? 'bg-rose-500 text-white' : 'bg-indigo-600 text-white'
            }`}>
              Recommended Action: {aiAnalysis.recommended_action}
            </div>
          </div>
        )}

        <div className="space-y-3">
          {events.map((event) => (
            <div key={event.id} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition border border-gray-100">
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-full ${
                  event.event_type === 'failed_login' || event.event_type === 'unauthorized_access' ? 'bg-red-100' :
                  event.event_type === 'motion_detected' ? 'bg-orange-100' :
                  event.event_type === 'system_armed' ? 'bg-green-100' : 'bg-blue-100'
                }`}>
                  {event.severity === 'danger' ? (
                    <AlertTriangle className="text-red-600" size={20} />
                  ) : (
                    <Activity size={20} className={
                      event.event_type === 'motion_detected' ? 'text-orange-600' :
                      event.event_type === 'system_armed' ? 'text-green-600' : 'text-blue-600'
                    } />
                  )}
                </div>
                <div>
                  <p className="font-medium">{event.description || event.event}</p>
                  <p className="text-sm text-gray-500">
                    {event.timestamp ? new Date(event.timestamp).toLocaleString() : event.time} • Source: {event.source}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => openEventDetailsModal(event)}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-50 hover:bg-blue-100 text-blue-600 transition duration-200 ease-in-out"
              >
                View Details
              </button>
            </div>
          ))}
          {events.length === 0 && (
            <div className="text-center py-12 text-gray-500 italic">
              No recent security events logged.
            </div>
          )}
        </div>
      </div>

      {/* Event Details Modal */}
      {isEventDetailsModalOpen && selectedEvent && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md relative">
            <h3 className="text-2xl font-bold mb-4 text-gray-800">Event Details</h3>
            <p className="text-lg font-semibold mb-2">{selectedEvent.event}</p>
            <p className="text-gray-700 mb-1"><span className="font-medium">Time:</span> {selectedEvent.time}</p>
            <p className="text-gray-700 mb-1"><span className="font-medium">Type:</span> {selectedEvent.type}</p>
            <p className="text-gray-700 mb-4"><span className="font-medium">Severity:</span> {selectedEvent.severity}</p>
            <p className="text-gray-600 mb-6">{selectedEvent.details}</p>
            <div className="flex justify-end">
              <button
                onClick={closeEventDetailsModal}
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out transform hover:scale-105 active:scale-95 flex items-center space-x-2"
              >
                <span>Close</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SecurityPage;
