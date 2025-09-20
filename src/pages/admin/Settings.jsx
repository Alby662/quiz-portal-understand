// src/pages/admin/SettingsPage.jsx
import React, { useState } from "react";

export default function Settings() {
  const [aiThreshold, setAiThreshold] = useState(75);
  const [platformName, setPlatformName] = useState("");
  const [platformLogo, setPlatformLogo] = useState("");
  const [platformColor, setPlatformColor] = useState("");
  const [quizDuration, setQuizDuration] = useState("");
  const [maxParticipants, setMaxParticipants] = useState("");

  const handleSave = () => {
    console.log({
      aiThreshold,
      platformName,
      platformLogo,
      platformColor,
      quizDuration,
      maxParticipants,
    });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>

      {/* AI Security */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-gray-800">AI Security</h2>
        <label className="block text-sm text-gray-500">AI Threshold</label>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min="0"
            max="100"
            value={aiThreshold}
            onChange={(e) => setAiThreshold(Number(e.target.value))}
            className="w-full"
          />
          <span className="text-gray-700">{aiThreshold}</span>
        </div>
      </div>

      {/* Platform Settings */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-800">Platform Settings</h2>
        <div>
          <label className="block text-sm text-gray-500 mb-1">Platform Name</label>
          <input
            type="text"
            value={platformName}
            onChange={(e) => setPlatformName(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-500 mb-1">Platform Logo</label>
          <input
            type="text"
            value={platformLogo}
            onChange={(e) => setPlatformLogo(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-500 mb-1">Platform Color</label>
          <input
            type="text"
            value={platformColor}
            onChange={(e) => setPlatformColor(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          />
        </div>
      </div>

      {/* Other Settings */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-800">Other Settings</h2>
        <div>
          <label className="block text-sm text-gray-500 mb-1">Default Quiz Duration</label>
          <input
            type="text"
            value={quizDuration}
            onChange={(e) => setQuizDuration(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-500 mb-1">
            Maximum Participants per Quiz
          </label>
          <input
            type="text"
            value={maxParticipants}
            onChange={(e) => setMaxParticipants(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          />
        </div>
      </div>

      {/* Save Button */}
      <div>
        <button
          onClick={handleSave}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
        >
          Save Settings
        </button>
      </div>
    </div>
  );
}