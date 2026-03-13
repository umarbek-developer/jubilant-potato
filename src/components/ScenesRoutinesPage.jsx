import React, { useState } from 'react';
import { Plus, Edit, Trash2, Zap, Clock, Home, Sunrise } from 'lucide-react';

const ScenesRoutinesPage = () => {
  const [scenes, setScenes] = useState([
    { id: 1, name: 'Morning Wake-up', icon: Sunrise, devices: 3, active: true, trigger: 'Daily, 7:00 AM' },
    { id: 2, name: 'Movie Night', icon: Zap, devices: 5, active: false, trigger: 'Manual Activation' },
    { id: 3, name: 'Away Mode', icon: Home, devices: 8, active: true, trigger: 'When no one is home' },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentScene, setCurrentScene] = useState(null);
  const [newSceneName, setNewSceneName] = useState('');
  const [newSceneTrigger, setNewSceneTrigger] = useState('');
  const [newSceneDevices, setNewSceneDevices] = useState(0);

  const openModal = (scene = null) => {
    setCurrentScene(scene);
    setNewSceneName(scene ? scene.name : '');
    setNewSceneTrigger(scene ? scene.trigger : '');
    setNewSceneDevices(scene ? scene.devices : 0);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentScene(null);
    setNewSceneName('');
    setNewSceneTrigger('');
    setNewSceneDevices(0);
  };

  const saveScene = () => {
    if (currentScene) {
      setScenes(scenes.map(s => s.id === currentScene.id ? { ...s, name: newSceneName, trigger: newSceneTrigger, devices: newSceneDevices } : s));
    } else {
      const newId = Math.max(...scenes.map(s => s.id)) + 1;
      setScenes([...scenes, { id: newId, name: newSceneName, icon: Home, devices: newSceneDevices, active: true, trigger: newSceneTrigger }]);
    }
    closeModal();
  };

  const deleteScene = (id) => {
    setScenes(scenes.filter(s => s.id !== id));
  };

  const toggleSceneActive = (id) => {
    setScenes(scenes.map(s => s.id === id ? { ...s, active: !s.active } : s));
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Scenes & Routines</h2>

      <div className="mb-6 flex justify-end">
        <button
          onClick={() => openModal()}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex items-center shadow-md transition"
        >
          <Plus size={20} className="mr-2" />
          Create New Scene
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {scenes.map(scene => (
          <div key={scene.id} className="bg-white rounded-lg shadow-md p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                {scene.icon && <scene.icon size={24} className="text-blue-500" />}
                <h3 className="text-xl font-semibold">{scene.name}</h3>
              </div>
              <div 
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  scene.active ? 'bg-green-600' : 'bg-gray-200'
                }`}
                onClick={() => toggleSceneActive(scene.id)}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    scene.active ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </div>
            </div>
            <p className="text-gray-600 mb-2">Trigger: {scene.trigger}</p>
            <p className="text-gray-600 mb-4">Devices: {scene.devices}</p>

            <div className="flex space-x-2 mt-auto">
              <button
                onClick={() => openModal(scene)}
                className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-600 transition"
                title="Edit Scene"
              >
                <Edit size={20} />
              </button>
              <button
                onClick={() => deleteScene(scene.id)}
                className="p-2 rounded-full bg-red-100 hover:bg-red-200 text-red-600 transition"
                title="Delete Scene"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Scene Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <h3 className="text-2xl font-bold mb-4">{currentScene ? 'Edit Scene' : 'Create New Scene'}</h3>
            <div className="mb-4">
              <label htmlFor="sceneName" className="block text-sm font-medium text-gray-700">Scene Name</label>
              <input
                type="text"
                id="sceneName"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                value={newSceneName}
                onChange={(e) => setNewSceneName(e.target.value)}
              />
            </div>
            <div className="mb-4">
              <label htmlFor="sceneTrigger" className="block text-sm font-medium text-gray-700">Trigger</label>
              <input
                type="text"
                id="sceneTrigger"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                value={newSceneTrigger}
                onChange={(e) => setNewSceneTrigger(e.target.value)}
              />
            </div>
            <div className="mb-4">
              <label htmlFor="sceneDevices" className="block text-sm font-medium text-gray-700">Number of Devices</label>
              <input
                type="number"
                id="sceneDevices"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                value={newSceneDevices}
                onChange={(e) => setNewSceneDevices(parseInt(e.target.value))}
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
                onClick={saveScene}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
              >
                {currentScene ? 'Save Changes' : 'Create Scene'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScenesRoutinesPage;
