import React, { useState } from 'react';
import { Video, Settings, Eye, ArrowLeft, XCircle } from 'lucide-react';

const CamerasPage = ({ cameras, setCameras, setCurrentPage }) => {
  const [selectedCamera, setSelectedCamera] = useState(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const openSettingsModal = (camera) => {
    // Ensure camera has all required properties with defaults
    const cameraWithDefaults = {
      ...camera,
      nightVision: camera.nightVision !== undefined ? camera.nightVision : false,
      recordingQuality: camera.recordingQuality || '720p',
      motionDetectionSensitivity: camera.motionDetectionSensitivity !== undefined ? camera.motionDetectionSensitivity : 50
    };
    setSelectedCamera(cameraWithDefaults);
    setIsSettingsModalOpen(true);
  };

  const closeSettingsModal = () => {
    setIsSettingsModalOpen(false);
    setSelectedCamera(null);
  };

  const updateCameraSettings = (updatedCamera) => {
    setCameras(cameras.map(cam => cam.id === updatedCamera.id ? updatedCamera : cam));
    setSelectedCamera(updatedCamera); // Update the modal's selectedCamera state as well
  };

  const toggleCameraStatus = (id) => {
    setCameras(cameras.map(cam => 
      cam.id === id ? { ...cam, status: cam.status === 'active' ? 'inactive' : 'active' } : cam
    ));
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setCurrentPage("security")}
          className="flex items-center text-blue-600 hover:text-blue-800 transition-colors duration-200 ease-in-out"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Security
        </button>
        <h2 className="text-3xl font-bold">Cameras Overview</h2>
        <div>{/* Placeholder to balance the header space */}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cameras.map(camera => (
          <div key={camera.id} className="bg-white rounded-lg shadow-md p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">{camera.name}</h3>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                camera.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {camera.status === 'active' ? 'Active' : 'Inactive'}
              </span>
            </div>
            <p className="text-gray-600 mb-4">{camera.location}</p>
            
            <div className="relative h-48 bg-gray-200 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
              {/* Placeholder for live feed */}
              {camera.status === 'active' ? (
                <Video className="text-gray-500" size={48} />
              ) : (
                <p className="text-gray-500">Camera Offline</p>
              )}
            </div>

            <div className="flex justify-between items-center mt-auto">
              <button
                onClick={() => toggleCameraStatus(camera.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition duration-200 ease-in-out ${
                  camera.status === 'active'
                    ? 'bg-red-500 hover:bg-red-600 text-white shadow-md'
                    : 'bg-green-500 hover:bg-green-600 text-white shadow-md'
                }`}
              >
                {camera.status === 'active' ? 'Turn OFF' : 'Turn ON'}
              </button>

              <div className="flex space-x-2">
                <button 
                  onClick={() => alert(`Showing live feed for ${camera.name}`)} 
                  className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-600 transition duration-200 ease-in-out shadow-sm"
                  title="Live Feeding"
                >
                  <Eye size={20} />
                </button>
                <button
                  onClick={() => openSettingsModal(camera)}
                  className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition duration-200 ease-in-out shadow-sm"
                  title="Settings"
                >
                  <Settings size={20} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Camera Settings Modal */}
      {isSettingsModalOpen && selectedCamera && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <h3 className="text-2xl font-bold mb-6 text-gray-800">{selectedCamera.name} Settings</h3>
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Night Vision</label>
                  <p className="text-xs text-gray-500">Enable infrared vision for low light</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => updateCameraSettings({ ...selectedCamera, nightVision: true })}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      selectedCamera.nightVision ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    ON
                  </button>
                  <button
                    onClick={() => updateCameraSettings({ ...selectedCamera, nightVision: false })}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      !selectedCamera.nightVision ? 'bg-red-500 text-white shadow-md' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    OFF
                  </button>
                </div>
              </div>
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">Recording Quality</label>
              <div className="grid grid-cols-2 gap-3">
                {['480p', '720p', '1080p', '4K'].map(quality => (
                  <button
                    key={quality}
                    type="button"
                    onClick={() => updateCameraSettings({ ...selectedCamera, recordingQuality: quality })}
                    className={`flex items-center p-3 rounded-lg border-2 transition-all duration-200 ease-in-out ${
                      selectedCamera.recordingQuality === quality
                        ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-md'
                        : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border-2 mr-3 transition-colors ${
                      selectedCamera.recordingQuality === quality
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300'
                    }`}>
                      {selectedCamera.recordingQuality === quality && (
                        <div className="w-2 h-2 bg-white rounded-full m-0.5" />
                      )}
                    </div>
                    <span className="font-medium">{quality}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Motion Detection Sensitivity</label>
                <span className="text-lg font-bold text-blue-600">{selectedCamera.motionDetectionSensitivity !== undefined ? selectedCamera.motionDetectionSensitivity : 50}%</span>
              </div>
              <p className="text-xs text-gray-500 mb-3">Adjust sensitivity from 0% (least sensitive) to 100% (most sensitive)</p>
              <div className="relative">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={selectedCamera.motionDetectionSensitivity !== undefined ? selectedCamera.motionDetectionSensitivity : 50}
                  onChange={(e) => updateCameraSettings({ ...selectedCamera, motionDetectionSensitivity: parseInt(e.target.value) })}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-thumb-blue"
                  style={{
                    background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(selectedCamera.motionDetectionSensitivity !== undefined ? selectedCamera.motionDetectionSensitivity : 50)}%, #e5e7eb ${(selectedCamera.motionDetectionSensitivity !== undefined ? selectedCamera.motionDetectionSensitivity : 50)}%, #e5e7eb 100%)`
                  }}
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Low</span>
                  <span>Medium</span>
                  <span>High</span>
                </div>
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <button
                onClick={closeSettingsModal}
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out transform hover:scale-105 active:scale-95 flex items-center space-x-2"
              >
                <span>Done</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CamerasPage;
