// src/components/CandidateDashboard.js
import React, { useState } from "react";
import {
  Search,
  Clock,
  ClipboardList,
  MoreHorizontal,
} from "lucide-react";

export default function CandidateDashboard() {
  const [completionRateView, setCompletionRateView] = useState("Weekly");
  const [resultsView, setResultsView] = useState("This Week");

  const tests = [
    {
      name: "JavaScript Fundamentals",
      status: "Upcoming",
      description: "Test your knowledge of JavaScript basics.",
      duration: "60 minutes",
      questions: "10 Questions",
    },
    {
      name: "Full Stack Developer Assessment",
      status: "Completed",
      description: "Evaluate your skills across the full stack.",
      duration: "90 minutes",
      questions: "20 Questions",
    },
  ];

  const recentTests = [
    {
      name: "JavaScript Fundamentals",
      candidates: 12,
      date: "2025-08-10",
      duration: "60 min",
      status: "Upcoming",
    },
    {
      name: "Full Stack Developer Assessment",
      candidates: 8,
      date: "2025-08-05",
      duration: "90 min",
      status: "Completed",
    },
  ];

  const statusBadge = (status) => {
    switch (status) {
      case "Upcoming":
        return "bg-blue-100 text-blue-800";
      case "Completed":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="font-inter bg-white p-6 rounded-lg">
      {/* Welcome Section */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Welcome back, John!</h1>
        <p className="text-gray-600">
          Ready to take your next assessment? Here are your available tests.
        </p>
        <div className="mt-4 relative max-w-sm">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search Test"
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Available Tests */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {tests.map((test, index) => (
          <div key={index} className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-lg font-semibold">{test.name}</h2>
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full ${statusBadge(
                  test.status
                )}`}
              >
                {test.status}
              </span>
            </div>
            <p className="text-gray-600 mb-4">{test.description}</p>
            <div className="flex items-center text-sm text-gray-500 space-x-4 mb-4">
              <div className="flex items-center space-x-1">
                <Clock size={16} /> <span>{test.duration}</span>
              </div>
              <div className="flex items-center space-x-1">
                <ClipboardList size={16} /> <span>{test.questions}</span>
              </div>
            </div>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
              Start Test
            </button>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Completion Rate */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex justify-between mb-4">
            <h3 className="text-lg font-semibold">Test Completion Rate</h3>
            <div className="space-x-2">
              {["Weekly", "Monthly"].map((view) => (
                <button
                  key={view}
                  onClick={() => setCompletionRateView(view)}
                  className={`px-3 py-1 rounded-lg text-sm ${
                    completionRateView === view
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>
          </div>
          {/* Chart Placeholder */}
          <div className="h-40 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500">
            Line Chart ({completionRateView})
          </div>
        </div>

        {/* Test Results */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex justify-between mb-4">
            <h3 className="text-lg font-semibold">Test Results</h3>
            <div className="space-x-2">
              {["This Week", "Last Week"].map((view) => (
                <button
                  key={view}
                  onClick={() => setResultsView(view)}
                  className={`px-3 py-1 rounded-lg text-sm ${
                    resultsView === view
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>
          </div>
          {/* Bar Chart Placeholder */}
          <div className="h-40 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500 mb-4">
            Bar Chart ({resultsView})
          </div>
          {/* Legend */}
          <div className="flex space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <span className="w-3 h-3 bg-red-500 rounded-full"></span>
              <span>High Risk</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-3 h-3 bg-yellow-400 rounded-full"></span>
              <span>Medium Risk</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              <span>Low Risk</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Tests Table */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Recent Tests</h3>
          <button className="text-blue-600 text-sm font-medium hover:underline">
            View All
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="py-2 px-4">Test Name</th>
                <th className="py-2 px-4">Candidates</th>
                <th className="py-2 px-4">Date</th>
                <th className="py-2 px-4">Duration</th>
                <th className="py-2 px-4">Status</th>
                <th className="py-2 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentTests.map((test, idx) => (
                <tr key={idx} className="border-b">
                  <td className="py-2 px-4">{test.name}</td>
                  <td className="py-2 px-4">{test.candidates}</td>
                  <td className="py-2 px-4">{test.date}</td>
                  <td className="py-2 px-4">{test.duration}</td>
                  <td className="py-2 px-4">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${statusBadge(
                        test.status
                      )}`}
                    >
                      {test.status}
                    </span>
                  </td>
                  <td className="py-2 px-4">
                    <MoreHorizontal className="text-gray-500 cursor-pointer" size={18} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}