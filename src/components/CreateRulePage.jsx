import React, { useState } from "react";

export default function CreateRulePage({ setCurrentPage, rules, setRules }) {
  const [ruleName, setRuleName] = useState("");
  const [triggerTime, setTriggerTime] = useState("");
  const [actions, setActions] = useState("");

  const handleSaveRule = () => {
    // Validate inputs
    if (!ruleName || !triggerTime || !actions) {
      alert("Please fill in all fields");
      return;
    }

    // Generate a unique ID for the new rule
    const newId = rules.length > 0 ? Math.max(...rules.map(r => r.id)) + 1 : 1;

    // Create new rule object
    const newRule = {
      id: newId,
      name: ruleName,
      enabled: true, // default enabled
      trigger: triggerTime,
      actions: actions.split(",").map(a => a.trim()), // convert to array
    };

    // Update rules state
    setRules([...rules, newRule]);

    // Clear input fields
    setRuleName("");
    setTriggerTime("");
    setActions("");

    // Navigate back to automation page
    setCurrentPage("automation");
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-6">Create New Automation Rule</h2>

      {/* Rule Name */}
      <div className="mb-4">
        <label className="block font-semibold mb-1">Rule Name</label>
        <input
          type="text"
          className="w-full border p-2 rounded"
          value={ruleName}
          onChange={(e) => setRuleName(e.target.value)}
          placeholder="Evening Mode"
        />
      </div>

      {/* Trigger Time */}
      <div className="mb-4">
        <label className="block font-semibold mb-1">Trigger (Time)</label>
        <input
          type="time"
          className="w-full border p-2 rounded"
          value={triggerTime}
          onChange={(e) => setTriggerTime(e.target.value)}
        />
      </div>

      {/* Actions */}
      <div className="mb-4">
        <label className="block font-semibold mb-1">Actions</label>
        <input
          type="text"
          className="w-full border p-2 rounded"
          value={actions}
          onChange={(e) => setActions(e.target.value)}
          placeholder="Turn on lights, Lock doors"
        />
      </div>

      {/* Buttons */}
      <div className="flex space-x-4 mt-6">
        <button
          className="px-6 py-3 bg-gray-300 rounded-lg"
          onClick={() => setCurrentPage("automation")}
        >
          Cancel
        </button>

        <button
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          onClick={handleSaveRule}
        >
          Save Rule
        </button>
      </div>
    </div>
  );
}
