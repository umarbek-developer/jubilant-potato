import {
  Home,
  Thermometer,
  Lightbulb,
  Lock,
  BarChart3,
  Activity,
  Settings,
  Zap,
  Workflow,
  Map,
  Bell,
  Users,
  Camera, // Changed from VideoCamera
  ClipboardList,
  UserCheck
} from "lucide-react";



// Navigation Component
const Navigation = ({ currentPage, setCurrentPage }) => {
  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Dashboard' },
    { id: 'climate', icon: Thermometer, label: 'Climate' },
    { id: 'lighting', icon: Lightbulb, label: 'Lighting' },
    { id: 'security', icon: Lock, label: 'Security' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics' },
    { id: 'devices', icon: Activity, label: 'Devices' },
    { id: 'settings', icon: Settings, label: 'Settings' },
    { id: "automation", icon: Workflow, label: "Automation" },
    { id: "notifications", icon: Bell, label: "Notifications" },
    { id: "users", icon: Users, label: "Users" },
    { id: "cameras", icon: Camera, label: "Cameras" }, // Changed from VideoCamera
    { id: "scenesRoutines", icon: ClipboardList, label: "Scenes & Routines" },
    { id: "guestAccess", icon: UserCheck, label: "Guest Access" },
  ];

  return (
    <nav className="bg-gray-900 text-white w-64 min-h-screen p-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Zap className="text-blue-400" />
          IoT Hub
        </h1>
      </div>
      <ul className="space-y-2 nav-list">
        {navItems.map(item => (
          <li key={item.id}>
            <button
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-lg transition ${currentPage === item.id
                  ? 'bg-blue-600 text-white'
                  : 'hover:bg-gray-800'
                }`}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Navigation;
