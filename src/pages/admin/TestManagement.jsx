// src/pages/admin/TestManagement.jsx
import React, { useState } from "react";
import {
  Search,
  Plus,
  Filter,
  Edit,
  Trash,
  MoreHorizontal,
  UserPlus,
} from "lucide-react";

export default function TestManagement() {
  const [searchQuestion, setSearchQuestion] = useState("");
  const [searchCandidate, setSearchCandidate] = useState("");

  const stats = [
    { label: "Total Questions", value: "1,247", color: "bg-blue-100", icon: "📝" },
    { label: "Active Tests", value: "23", color: "bg-green-100", icon: "✅" },
    { label: "Candidates", value: "456", color: "bg-purple-100", icon: "👤" },
    { label: "Completed Tests", value: "189", color: "bg-yellow-100", icon: "🏆" },
  ];

  const questions = [
    {
      question: "What is the time complexity of binary search?",
      category: "Technical",
      difficulty: "Medium",
      tags: ["Algorithm", "DSA"],
    },
  ];

  const candidates = [
    {
      name: "Sarah Johnson",
      email: "sarah@email.com",
      status: "Completed",
      lastLogin: "2 hours ago",
      score: 85,
    },
  ];

  return (
    <div className="p-6 space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="bg-white rounded-xl shadow p-4 flex items-center justify-between"
          >
            <div>
              <p className="text-gray-500 text-sm">{stat.label}</p>
              <h2 className="text-xl font-bold">{stat.value}</h2>
            </div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${stat.color}`}>
              <span className="text-lg">{stat.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Question Bank */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-4">
          <h2 className="text-lg font-semibold">Question Bank</h2>
          <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            <Plus size={18} /> Add Question
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search questions..."
              value={searchQuestion}
              onChange={(e) => setSearchQuestion(e.target.value)}
              className="pl-10 pr-3 py-2 border border-gray-300 rounded-lg w-full"
            />
          </div>
          <select className="border border-gray-300 rounded-lg px-3 py-2">
            <option>All Categories</option>
          </select>
          <select className="border border-gray-300 rounded-lg px-3 py-2">
            <option>All Difficulty</option>
          </select>
        </div>

        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full min-w-[500px]">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-3">Question</th>
                <th className="p-3">Category</th>
                <th className="p-3">Difficulty</th>
                <th className="p-3">Tags</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {questions
                .filter((q) =>
                  q.question.toLowerCase().includes(searchQuestion.toLowerCase())
                )
                .map((q, i) => (
                  <tr key={i} className="border-b">
                    <td className="p-3">{q.question}</td>
                    <td className="p-3">
                      <span className="px-2 py-1 text-sm bg-blue-100 text-blue-800 rounded">
                        {q.category}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-1 text-sm bg-green-100 text-green-800 rounded">
                        {q.difficulty}
                      </span>
                    </td>
                    <td className="p-3 space-x-1">
                      {q.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 text-sm bg-gray-100 text-gray-700 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </td>
                    <td className="p-3 flex items-center gap-3">
                      <Edit size={16} className="text-blue-500 cursor-pointer" />
                      <Trash size={16} className="text-red-500 cursor-pointer" />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create New Test */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Create New Test</h2>
        <div className="grid lg:grid-cols-3 gap-4">
          {/* Test Configuration */}
          <div className="bg-white p-4 rounded-lg shadow space-y-3 lg:col-span-2">
            <h3 className="font-semibold">Test Configuration</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <input className="border p-2 rounded" placeholder="Test Title" />
              <input
                className="border p-2 rounded"
                placeholder="Duration (minutes)"
              />
              <select className="border p-2 rounded">
                <option>Proctored</option>
                <option>Non-proctored</option>
              </select>
              <input
                className="border p-2 rounded"
                placeholder="Passing Score (%)"
              />
            </div>
            <h3 className="font-semibold pt-3">Question Selection</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <input
                className="border p-2 rounded"
                placeholder="Technical Questions"
              />
              <input
                className="border p-2 rounded"
                placeholder="Logical Questions"
              />
              <select className="border p-2 rounded">
                <option>Balanced</option>
                <option>Technical-heavy</option>
                <option>Logical-heavy</option>
              </select>
            </div>
          </div>

          {/* Test Rules */}
          <div className="bg-white p-4 rounded-lg shadow space-y-2">
            <h3 className="font-semibold">Test Rules</h3>
            <label className="flex items-center gap-2">
              <input type="checkbox" /> Enable webcam monitoring
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" /> Track tab switches
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" /> Randomize questions
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" /> Show results immediately
            </label>
            <button className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 mt-3">
              Create Test
            </button>
          </div>
        </div>
      </div>

      {/* Candidate Management */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-4">
          <h2 className="text-lg font-semibold">Candidate Management</h2>
          <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            <UserPlus size={18} /> Add Candidate
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search candidates..."
              value={searchCandidate}
              onChange={(e) => setSearchCandidate(e.target.value)}
              className="pl-10 pr-3 py-2 border border-gray-300 rounded-lg w-full"
            />
          </div>
          <select className="border border-gray-300 rounded-lg px-3 py-2">
            <option>All Status</option>
          </select>
        </div>

        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full min-w-[500px]">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-3">Candidate</th>
                <th className="p-3">Test Status</th>
                <th className="p-3">Last Login</th>
                <th className="p-3">Score</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {candidates
                .filter((c) =>
                  c.name.toLowerCase().includes(searchCandidate.toLowerCase())
                )
                .map((c, i) => (
                  <tr key={i} className="border-b">
                    <td className="p-3 flex items-center gap-3">
                      <img
                        src="https://i.pravatar.cc/40"
                        alt={c.name}
                        className="w-8 h-8 rounded-full"
                      />
                      <div>
                        <p className="font-medium">{c.name}</p>
                        <p className="text-sm text-gray-500">{c.email}</p>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-1 text-sm bg-green-100 text-green-800 rounded">
                        {c.status}
                      </span>
                    </td>
                    <td className="p-3">{c.lastLogin}</td>
                    <td className="p-3 text-green-600 font-semibold">{c.score}%</td>
                    <td className="p-3">
                      <MoreHorizontal className="text-gray-500 cursor-pointer" />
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