// src/pages/admin/TestResultsAnalytics.jsx
import React, { useState } from "react";
import { Search } from "lucide-react";

export default function TestResults() {
  const [search, setSearch] = useState("");

  const candidates = [
    { name: "Ethan Harper", test: "Math Test", score: 85, time: "45 min" },
    { name: "Olivia Bennett", test: "Science Test", score: 70, time: "60 min" },
    { name: "Noah Carter", test: "English Test", score: 90, time: "30 min" },
    { name: "Ava Thompson", test: "History Test", score: 60, time: "50 min" },
    { name: "Liam Foster", test: "Math Test", score: 75, time: "55 min" },
  ];

  const scoreDistribution = [
    { range: "0-20", value: 20 },
    { range: "21-40", value: 40 },
    { range: "41-60", value: 50 },
    { range: "61-80", value: 60 },
    { range: "81-100", value: 55 },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Test Results Analytics</h1>
        <p className="text-gray-500">
          Analyze candidate performance across all tests
        </p>
      </div>

      {/* Search and Actions */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by candidate name or test"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-3 py-2 border border-gray-300 rounded-lg w-full"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <button className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50">
            Filter by Test
          </button>
          <button className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50">
            Export Data
          </button>
        </div>
      </div>

      {/* Overall Performance */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Overall Performance</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4 shadow text-center">
            <p className="text-sm text-gray-500">Average Score</p>
            <p className="text-2xl font-bold">75%</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow text-center">
            <p className="text-sm text-gray-500">Top Score</p>
            <p className="text-2xl font-bold">95%</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow text-center">
            <p className="text-sm text-gray-500">Bottom Score</p>
            <p className="text-2xl font-bold">50%</p>
          </div>
        </div>
      </div>

      {/* Score Distribution */}
    <div className="bg-white rounded-lg p-4 shadow">
  <div className="flex justify-between items-end h-40">
    {scoreDistribution.map((item, idx) => (
      <div key={idx} className="flex flex-col items-center">
        <div
          className="bg-gray-300 border-t-4 border-b border-t-gray-600 w-8 rounded-t"
          style={{
            height: `${(item.value / 100) * 160}px` // maps % to pixels in h-40 container
          }}
        />
        <p className="text-xs mt-2">{item.range}</p>
      </div>
    ))}
  </div>
</div>


      {/* Candidate Results Table */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Candidate Results</h2>
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="p-3 font-medium text-gray-700">Candidate</th>
                <th className="p-3 font-medium text-gray-700">Test</th>
                <th className="p-3 font-medium text-gray-700">Score</th>
                <th className="p-3 font-medium text-gray-700">Time Taken</th>
                <th className="p-3 font-medium text-gray-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {candidates
                .filter(
                  (c) =>
                    c.name.toLowerCase().includes(search.toLowerCase()) ||
                    c.test.toLowerCase().includes(search.toLowerCase())
                )
                .map((c, i) => (
                  <tr key={i} className="border-t">
                    <td className="p-3">{c.name}</td>
                    <td className="p-3 text-blue-600 hover:underline cursor-pointer">{c.test}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 h-2 rounded">
                          <div
                            className="bg-blue-500 h-2 rounded"
                            style={{ width: `${c.score}%` }}
                          />
                        </div>
                        <span>{c.score}</span>
                      </div>
                    </td>
                    <td className="p-3">{c.time}</td>
                    <td className="p-3">
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">
                        Completed
                      </span>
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