// src/pages/admin/TestMonitoring.jsx
import React, { useState } from "react";
import { Search } from "lucide-react";

export default function TestMonitoring() {
  const [search, setSearch] = useState("");
  const [selectedTest, setSelectedTest] = useState("All Tests");
  const [selectedCandidate, setSelectedCandidate] = useState("All Candidates");

  const candidates = [
    {
      name: "Ethan Harper",
      test: "Math Exam",
      status: "In Progress",
      statusColor: "bg-blue-100 text-blue-800",
      proctoring: "No issues detected",
      link: "#",
    },
    {
      name: "Olivia Bennett",
      test: "Science Quiz",
      status: "Completed",
      statusColor: "bg-green-100 text-green-800",
      proctoring: "Suspicious activity flagged",
      link: "#",
    },
    {
      name: "Noah Carter",
      test: "History Test",
      status: "In Progress",
      statusColor: "bg-blue-100 text-blue-800",
      proctoring: "Minor distractions noted",
      link: "#",
    },
    {
      name: "Ava Thompson",
      test: "English Exam",
      status: "Completed",
      statusColor: "bg-green-100 text-green-800",
      proctoring: "No issues detected",
      link: "#",
    },
    {
      name: "Liam Foster",
      test: "Computer Science Quiz",
      status: "In Progress",
      statusColor: "bg-blue-100 text-blue-800",
      proctoring: "Suspicious activity flagged",
      link: "#",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Test Monitoring</h1>
        <p className="text-gray-500">
          Monitor candidate progress and proctoring results in real-time.
        </p>
      </div>

      {/* Search and Filters */}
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

        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={selectedTest}
            onChange={(e) => setSelectedTest(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2"
          >
            <option>All Tests</option>
            <option>Math Exam</option>
            <option>Science Quiz</option>
            <option>History Test</option>
            <option>English Exam</option>
            <option>Computer Science Quiz</option>
          </select>

          <select
            value={selectedCandidate}
            onChange={(e) => setSelectedCandidate(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2"
          >
            <option>All Candidates</option>
            {candidates.map((c, i) => (
              <option key={i}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full min-w-[600px]">
          <thead>
            <tr className="bg-gray-50 text-left">
              <th className="p-3 font-medium text-gray-700">Candidate</th>
              <th className="p-3 font-medium text-gray-700">Test</th>
              <th className="p-3 font-medium text-gray-700">Status</th>
              <th className="p-3 font-medium text-gray-700">Proctoring Results</th>
              <th className="p-3 font-medium text-gray-700">Recordings</th>
            </tr>
          </thead>
          <tbody>
            {candidates
              .filter(
                (c) =>
                  (selectedTest === "All Tests" || c.test === selectedTest) &&
                  (selectedCandidate === "All Candidates" ||
                    c.name === selectedCandidate) &&
                  (c.name.toLowerCase().includes(search.toLowerCase()) ||
                    c.test.toLowerCase().includes(search.toLowerCase()))
              )
              .map((c, i) => (
                <tr key={i} className="border-t">
                  <td className="p-3">{c.name}</td>
                  <td className="p-3 text-blue-600 hover:underline cursor-pointer">
                    {c.test}
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 text-sm rounded ${c.statusColor}`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="p-3 text-gray-700">{c.proctoring}</td>
                  <td className="p-3">
                    <a
                      href={c.link}
                      className="text-blue-600 hover:underline font-medium"
                    >
                      View
                    </a>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}