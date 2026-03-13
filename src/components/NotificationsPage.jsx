import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Bell,
  Mail,
  AlertTriangle,
  CheckCircle,
  BrainCircuit,
  Sparkles,
  RefreshCcw,
  Eye,
  Trash2,
  Settings,
  Shield,
  Zap,
  Thermometer,
  Droplets,
  X,
  Plus,
} from "lucide-react";

const NOTIFICATIONS_API = "http://127.0.0.1:8000/api/notifications/";

const NotificationsPage = () => {
  const [filter, setFilter] = useState("all");
  const [notifications, setNotifications] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [dailyDigest, setDailyDigest] = useState("");
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [notificationSettings, setNotificationSettings] = useState({
    push_enabled: true,
    email_enabled: false,
    sound_enabled: true,
    critical_only: false,
    quiet_hours_start: "22:00",
    quiet_hours_end: "07:00",
  });
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [newNotification, setNewNotification] = useState({
    title: "",
    body: "",
    priority: "medium",
    category: "general",
  });

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get(NOTIFICATIONS_API);
      setNotifications(response.data);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  const handleProcessEvents = async () => {
    setIsProcessing(true);
    try {
      // Simulate raw events for demonstration
      const dummyEvents = [
        {
          type: "motion",
          source: "Backend Room",
          description: "Motion detected",
        },
        {
          type: "power",
          source: "Smart Meter",
          description: "Energy spike of 1.2kW",
        },
      ];
      await axios.post(`${NOTIFICATIONS_API}process/`, { events: dummyEvents });
      fetchNotifications();
    } catch (error) {
      console.error("Processing failed:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateSummary = async () => {
    setIsGeneratingSummary(true);
    try {
      const response = await axios.get(`${NOTIFICATIONS_API}summary/`);
      setDailyDigest(response.data.summary);
    } catch (error) {
      console.error("Summary failed:", error);
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.patch(`${NOTIFICATIONS_API}${id}/`, { is_read: true });
      fetchNotifications();
    } catch (error) {
      console.error("Mark as read failed:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.post(`${NOTIFICATIONS_API}mark-all-read/`);
      fetchNotifications();
    } catch (error) {
      console.error("Mark all as read failed:", error);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await axios.delete(`${NOTIFICATIONS_API}${id}/`);
      fetchNotifications();
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const deleteSelected = async () => {
    try {
      await Promise.all(
        selectedNotifications.map((id) =>
          axios.delete(`${NOTIFICATIONS_API}${id}/`),
        ),
      );
      setSelectedNotifications([]);
      setIsSelectMode(false);
      fetchNotifications();
    } catch (error) {
      console.error("Bulk delete failed:", error);
    }
  };

  const toggleSelectNotification = (id) => {
    setSelectedNotifications((prev) =>
      prev.includes(id) ? prev.filter((nid) => nid !== id) : [...prev, id],
    );
  };

  const saveSettings = async () => {
    try {
      await axios.post(`${NOTIFICATIONS_API}settings/`, notificationSettings);
      setShowSettingsModal(false);
    } catch (error) {
      console.error("Save settings failed:", error);
    }
  };

  const handleAddNotification = async () => {
    if (!newNotification.title || !newNotification.body) {
      alert("Please fill in title and message");
      return;
    }
    try {
      await axios.post(NOTIFICATIONS_API, newNotification);
      setNewNotification({
        title: "",
        body: "",
        priority: "medium",
        category: "general",
      });
      setShowAddModal(false);
      fetchNotifications();
    } catch (error) {
      console.error("Add notification failed:", error);
      alert("Failed to add notification. Make sure the backend is running.");
    }
  };

  const getNotificationIcon = (category) => {
    switch (category) {
      case "security":
        return <Shield size={20} />;
      case "climate":
        return <Thermometer size={20} />;
      case "energy":
        return <Zap size={20} />;
      case "water":
        return <Droplets size={20} />;
      default:
        return <Bell size={20} />;
    }
  };

  const filteredNotifications = notifications.filter((notif) => {
    if (filter === "unread") {
      return !notif.is_read;
    }
    if (filter === "alerts") {
      return notif.priority === "high" || notif.priority === "critical";
    }
    return true;
  });

  return (
    <div className="p-6">
      {/* Header with Settings */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Notifications & Alerts</h2>
        <div className="flex gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition shadow-lg font-semibold"
          >
            <Plus size={20} />
            Create Notification
          </button>
          <button
            onClick={() => setShowSettingsModal(true)}
            className="p-3 bg-gray-100 hover:bg-gray-200 rounded-xl transition"
            title="Notification Settings"
          >
            <Settings size={20} className="text-gray-600" />
          </button>
          <button
            onClick={fetchNotifications}
            className="p-3 bg-white shadow-sm border border-gray-200 rounded-xl hover:bg-gray-50 transition"
          >
            <RefreshCcw size={20} className="text-gray-600" />
          </button>
          <button
            onClick={handleGenerateSummary}
            disabled={isGeneratingSummary}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-5 py-3 rounded-xl transition shadow-lg font-semibold"
          >
            <BrainCircuit size={20} />
            {isGeneratingSummary ? "Summarizing..." : "Daily Digest"}
          </button>
          <button
            onClick={handleProcessEvents}
            disabled={isProcessing}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-5 py-3 rounded-xl transition shadow-lg font-semibold"
          >
            <Sparkles size={20} />
            {isProcessing ? "Processing..." : "Run Intelligence"}
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total</p>
              <p className="text-3xl font-bold text-gray-800">
                {notifications.length}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Bell size={24} className="text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Unread</p>
              <p className="text-3xl font-bold text-gray-800">
                {notifications.filter((n) => !n.is_read).length}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <Mail size={24} className="text-red-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">High Priority</p>
              <p className="text-3xl font-bold text-gray-800">
                {
                  notifications.filter(
                    (n) => n.priority === "high" || n.priority === "critical",
                  ).length
                }
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <AlertTriangle size={24} className="text-orange-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Read</p>
              <p className="text-3xl font-bold text-gray-800">
                {notifications.filter((n) => n.is_read).length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle size={24} className="text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {isSelectMode && (
        <div className="mb-6 bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-center justify-between animate-in slide-in-from-top-2">
          <div className="flex items-center gap-4">
            <span className="font-semibold text-indigo-900">
              {selectedNotifications.length} selected
            </span>
            <button
              onClick={deleteSelected}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition"
            >
              <Trash2 size={18} />
              Delete Selected
            </button>
            <button
              onClick={() => {
                markAllAsRead();
                setSelectedNotifications([]);
                setIsSelectMode(false);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition"
            >
              <CheckCircle size={18} />
              Mark Read
            </button>
          </div>
          <button
            onClick={() => {
              setIsSelectMode(false);
              setSelectedNotifications([]);
            }}
            className="p-2 text-gray-500 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>
      )}

      {dailyDigest && (
        <div className="mb-6 bg-indigo-950 border border-indigo-500/30 rounded-2xl p-6 text-white animate-in zoom-in-95">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-500/20 p-2 rounded-lg">
                <BrainCircuit className="text-indigo-400" />
              </div>
              <h3 className="font-bold text-lg">AI Home Activity Summary</h3>
            </div>
            <button
              onClick={() => setDailyDigest("")}
              className="text-indigo-400 hover:text-white"
            >
              <Eye size={20} />
            </button>
          </div>
          <p className="text-indigo-100 italic leading-relaxed">
            "{dailyDigest}"
          </p>
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
              filter === "all"
                ? "bg-blue-600 text-white shadow-md"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter("unread")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
              filter === "unread"
                ? "bg-blue-600 text-white shadow-md"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Unread
            {notifications.filter((n) => !n.is_read).length > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                {notifications.filter((n) => !n.is_read).length}
              </span>
            )}
          </button>
          <button
            onClick={() => setFilter("alerts")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
              filter === "alerts"
                ? "bg-blue-600 text-white shadow-md"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Alerts
            {notifications.filter(
              (n) =>
                (n.priority === "high" || n.priority === "critical") &&
                !n.is_read,
            ).length > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                {
                  notifications.filter(
                    (n) =>
                      (n.priority === "high" || n.priority === "critical") &&
                      !n.is_read,
                  ).length
                }
              </span>
            )}
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsSelectMode(!isSelectMode)}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              isSelectMode
                ? "bg-indigo-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            {isSelectMode ? "Done Selecting" : "Select Multiple"}
          </button>
          <button
            onClick={markAllAsRead}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition"
          >
            Mark All Read
          </button>
          <button
            onClick={() => {
              if (window.confirm("Delete all notifications?")) {
                Promise.all(
                  notifications.map((n) =>
                    axios.delete(`${NOTIFICATIONS_API}${n.id}/`),
                  ),
                ).then(fetchNotifications);
              }
            }}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition flex items-center gap-2"
          >
            <Trash2 size={18} />
            Clear All
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((notif) => (
            <div
              key={notif.id}
              className={`bg-white rounded-lg shadow-md p-4 transition-all hover:shadow-lg ${!notif.is_read ? "border-l-4 border-blue-500" : "opacity-70"} ${isSelectMode && selectedNotifications.includes(notif.id) ? "ring-2 ring-indigo-500" : ""}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  {isSelectMode && (
                    <input
                      type="checkbox"
                      checked={selectedNotifications.includes(notif.id)}
                      onChange={() => toggleSelectNotification(notif.id)}
                      className="mt-1 w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                  )}
                  <div
                    className={`p-2 rounded-full ${
                      notif.priority === "critical" || notif.priority === "high"
                        ? "bg-red-100"
                        : notif.priority === "medium"
                          ? "bg-amber-100"
                          : "bg-blue-100"
                    }`}
                  >
                    {notif.category && (
                      <span className="text-gray-600">
                        {getNotificationIcon(notif.category)}
                      </span>
                    )}
                    {!notif.category &&
                      (notif.priority === "critical" ||
                      notif.priority === "high" ? (
                        <AlertTriangle size={20} className="text-red-600" />
                      ) : notif.priority === "medium" ? (
                        <CheckCircle size={20} className="text-amber-600" />
                      ) : (
                        <Bell size={20} className="text-blue-600" />
                      ))}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p
                        className={`${!notif.is_read ? "font-semibold text-slate-900" : "text-slate-600"}`}
                      >
                        {notif.title}
                      </p>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                          notif.priority === "critical"
                            ? "bg-rose-500 text-white"
                            : notif.priority === "high"
                              ? "bg-rose-100 text-rose-600"
                              : notif.priority === "medium"
                                ? "bg-amber-100 text-amber-600"
                                : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {notif.priority}
                      </span>
                    </div>
                    <p className="text-slate-600 text-sm mt-1">{notif.body}</p>
                    <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                      <RefreshCcw size={10} />
                      {new Date(notif.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!isSelectMode && !notif.is_read && (
                    <button
                      onClick={() => markAsRead(notif.id)}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                      title="Mark as read"
                    >
                      <CheckCircle size={18} />
                    </button>
                  )}
                  {!isSelectMode && (
                    <button
                      onClick={() => deleteNotification(notif.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-lg shadow-md p-4 text-center text-gray-500">
            No notifications found for this filter.
          </div>
        )}
      </div>

      {/* Notification Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">
                Notification Settings
              </h3>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-800">
                    Push Notifications
                  </p>
                  <p className="text-sm text-gray-500">
                    Receive browser push notifications
                  </p>
                </div>
                <button
                  onClick={() =>
                    setNotificationSettings((prev) => ({
                      ...prev,
                      push_enabled: !prev.push_enabled,
                    }))
                  }
                  className={`w-12 h-6 rounded-full transition relative ${notificationSettings.push_enabled ? "bg-green-500" : "bg-gray-300"}`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full shadow absolute top-1 transition-transform ${notificationSettings.push_enabled ? "left-7" : "left-1"}`}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-800">
                    Email Notifications
                  </p>
                  <p className="text-sm text-gray-500">
                    Get daily summaries via email
                  </p>
                </div>
                <button
                  onClick={() =>
                    setNotificationSettings((prev) => ({
                      ...prev,
                      email_enabled: !prev.email_enabled,
                    }))
                  }
                  className={`w-12 h-6 rounded-full transition relative ${notificationSettings.email_enabled ? "bg-green-500" : "bg-gray-300"}`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full shadow absolute top-1 transition-transform ${notificationSettings.email_enabled ? "left-7" : "left-1"}`}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-800">Sound Alerts</p>
                  <p className="text-sm text-gray-500">
                    Play sound for new notifications
                  </p>
                </div>
                <button
                  onClick={() =>
                    setNotificationSettings((prev) => ({
                      ...prev,
                      sound_enabled: !prev.sound_enabled,
                    }))
                  }
                  className={`w-12 h-6 rounded-full transition relative ${notificationSettings.sound_enabled ? "bg-green-500" : "bg-gray-300"}`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full shadow absolute top-1 transition-transform ${notificationSettings.sound_enabled ? "left-7" : "left-1"}`}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-800">Critical Only</p>
                  <p className="text-sm text-gray-500">
                    Only show critical alerts
                  </p>
                </div>
                <button
                  onClick={() =>
                    setNotificationSettings((prev) => ({
                      ...prev,
                      critical_only: !prev.critical_only,
                    }))
                  }
                  className={`w-12 h-6 rounded-full transition relative ${notificationSettings.critical_only ? "bg-green-500" : "bg-gray-300"}`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full shadow absolute top-1 transition-transform ${notificationSettings.critical_only ? "left-7" : "left-1"}`}
                  />
                </button>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="font-semibold text-gray-800 mb-3">Quiet Hours</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Start
                    </label>
                    <input
                      type="time"
                      value={notificationSettings.quiet_hours_start}
                      onChange={(e) =>
                        setNotificationSettings((prev) => ({
                          ...prev,
                          quiet_hours_start: e.target.value,
                        }))
                      }
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      End
                    </label>
                    <input
                      type="time"
                      value={notificationSettings.quiet_hours_end}
                      onChange={(e) =>
                        setNotificationSettings((prev) => ({
                          ...prev,
                          quiet_hours_end: e.target.value,
                        }))
                      }
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition"
              >
                Cancel
              </button>
              <button
                onClick={saveSettings}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Notification Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">
                Create Notification
              </h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setNewNotification({
                    title: "",
                    body: "",
                    priority: "medium",
                    category: "general",
                  });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={newNotification.title}
                  onChange={(e) =>
                    setNewNotification((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  placeholder="e.g., Motion Detected"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  value={newNotification.body}
                  onChange={(e) =>
                    setNewNotification((prev) => ({
                      ...prev,
                      body: e.target.value,
                    }))
                  }
                  placeholder="e.g., Motion detected in the backyard at 10:30 PM"
                  rows={3}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <select
                  value={newNotification.priority}
                  onChange={(e) =>
                    setNewNotification((prev) => ({
                      ...prev,
                      priority: e.target.value,
                    }))
                  }
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={newNotification.category}
                  onChange={(e) =>
                    setNewNotification((prev) => ({
                      ...prev,
                      category: e.target.value,
                    }))
                  }
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="general">General</option>
                  <option value="security">Security</option>
                  <option value="climate">Climate</option>
                  <option value="energy">Energy</option>
                  <option value="water">Water</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setNewNotification({
                    title: "",
                    body: "",
                    priority: "medium",
                    category: "general",
                  });
                }}
                className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition"
              >
                Cancel
              </button>
              <button
                onClick={handleAddNotification}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
              >
                Create Notification
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
