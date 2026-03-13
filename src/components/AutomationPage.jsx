import React from 'react';
import { Plus, Edit } from 'lucide-react'; // Import Edit icon

const AutomationPage = ({ rules, setRules, setCurrentPage, setRuleToEdit }) => {

  const toggleRule = (id) => {
    setRules(rules.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  const handleEditRule = (rule) => {
    setRuleToEdit(rule); // Set the rule to be edited
    setCurrentPage("createRule"); // Navigate to the CreateRulePage
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Automation Rules</h2>

      <button
        className="mb-6 px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-semibold rounded-lg shadow-lg hover:from-blue-600 hover:to-blue-800 transition duration-300 ease-in-out transform hover:scale-105 flex items-center justify-center space-x-2"
        onClick={() => { setRuleToEdit(null); setCurrentPage("createRule"); }}
      >
        <Plus size={20} className="inline-block mr-2" />
        Create New Rule
      </button>

      <div className="space-y-4">
        {rules.length === 0 ? (
          <p>No automation rules yet.</p>
        ) : (
          rules.map(rule => (
            <div key={rule.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => toggleRule(rule.id)}
                    className={`w-14 h-8 rounded-full transition relative ${rule.enabled ? 'bg-green-500' : 'bg-gray-300'}`}
                  >
                    <div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition absolute top-1 ${rule.enabled ? 'left-7' : 'left-1'}`} />
                  </button>
                  <div>
                    <h4 className="font-semibold text-lg">{rule.name}</h4>
                    <p className="text-sm text-gray-500">Trigger: {rule.trigger}</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleEditRule(rule)}
                  className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-600 transition shadow-sm"
                  title="Edit Rule"
                >
                  <Edit size={20} />
                </button>
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <p className="text-sm text-gray-600">Actions:</p>
                <p className="font-medium">{rule.actions.join(", ")}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AutomationPage;
