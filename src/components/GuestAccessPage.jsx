import React, { useState } from 'react';
import { UserPlus, UserX, Key, Clock, Settings, Plus, Home } from 'lucide-react';

const GuestAccessPage = () => {
  const [guestAccesses, setGuestAccesses] = useState([
    { id: 1, name: 'Alice Smith', accessCode: '1234', duration: '24 hours', device: 'Front Door Lock', active: true },
    { id: 2, name: 'Bob Johnson', accessCode: '5678', duration: '7 days', device: 'Garage Door', active: false },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentGuest, setCurrentGuest] = useState(null);
  const [guestName, setGuestName] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [duration, setDuration] = useState('');
  const [device, setDevice] = useState('');

  const openModal = (guest = null) => {
    setCurrentGuest(guest);
    setGuestName(guest ? guest.name : '');
    setAccessCode(guest ? guest.accessCode : '');
    setDuration(guest ? guest.duration : '');
    setDevice(guest ? guest.device : '');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentGuest(null);
    setGuestName('');
    setAccessCode('');
    setDuration('');
    setDevice('');
  };

  const saveGuestAccess = () => {
    if (currentGuest) {
      setGuestAccesses(guestAccesses.map(g => g.id === currentGuest.id ? { ...g, name: guestName, accessCode, duration, device } : g));
    } else {
      const newId = Math.max(...guestAccesses.map(g => g.id)) + 1;
      setGuestAccesses([...guestAccesses, { id: newId, name: guestName, accessCode, duration, device, active: true }]);
    }
    closeModal();
  };

  const toggleGuestActive = (id) => {
    setGuestAccesses(guestAccesses.map(g => g.id === id ? { ...g, active: !g.active } : g));
  };

  const deleteGuest = (id) => {
    setGuestAccesses(guestAccesses.filter(g => g.id !== id));
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Guest Access Management</h2>

      <div className="mb-6 flex justify-end">
        <button
          onClick={() => openModal()}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex items-center shadow-md transition"
        >
          <Plus size={20} className="mr-2" />
          Add New Guest
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {guestAccesses.map(guest => (
          <div key={guest.id} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">{guest.name}</h3>
              <div 
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  guest.active ? 'bg-green-600' : 'bg-gray-200'
                }`}
                onClick={() => toggleGuestActive(guest.id)}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    guest.active ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-gray-700 mb-4">
              <div className="flex items-center"><Key size={16} className="mr-2" /> Access Code: <span className="font-medium ml-1">{guest.accessCode}</span></div>
              <div className="flex items-center"><Clock size={16} className="mr-2" /> Duration: <span className="font-medium ml-1">{guest.duration}</span></div>
              <div className="flex items-center"><Home size={16} className="mr-2" /> Device: <span className="font-medium ml-1">{guest.device}</span></div>
            </div>
            <div className="flex space-x-2 mt-auto justify-end">
              <button
                onClick={() => openModal(guest)}
                className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-600 transition"
                title="Edit Guest Access"
              >
                <Settings size={20} />
              </button>
              <button
                onClick={() => deleteGuest(guest.id)}
                className="p-2 rounded-full bg-red-100 hover:bg-red-200 text-red-600 transition"
                title="Revoke Access"
              >
                <UserX size={20} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Guest Access Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <h3 className="text-2xl font-bold mb-4">{currentGuest ? 'Edit Guest Access' : 'Add New Guest Access'}</h3>
            <div className="mb-4">
              <label htmlFor="guestName" className="block text-sm font-medium text-gray-700">Guest Name</label>
              <input
                type="text"
                id="guestName"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
              />
            </div>
            <div className="mb-4">
              <label htmlFor="accessCode" className="block text-sm font-medium text-gray-700">Access Code</label>
              <input
                type="text"
                id="accessCode"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
              />
            </div>
            <div className="mb-4">
              <label htmlFor="duration" className="block text-sm font-medium text-gray-700">Duration</label>
              <input
                type="text"
                id="duration"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>
            <div className="mb-4">
              <label htmlFor="device" className="block text-sm font-medium text-gray-700">Device</label>
              <input
                type="text"
                id="device"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                value={device}
                onChange={(e) => setDevice(e.target.value)}
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-800 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={saveGuestAccess}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
              >
                {currentGuest ? 'Save Changes' : 'Add Guest Access'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GuestAccessPage;




