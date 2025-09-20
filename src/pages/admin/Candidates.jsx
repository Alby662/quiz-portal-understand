// src/pages/admin/Candidates.jsx

import React, { useState } from "react";
import { Search, ChevronDown } from "lucide-react";

export default function Candidates() {
  const [search, setSearch] = useState("");

  const candidates = [
    {
      name: "Ethan Harper",
      email: "ethan.harper@email.com",
      test: "Software Engineering",
      status: "Completed",
      login: "2024-01-15 10:00 AM",
    },
    {
      name: "Olivia Bennett",
      email: "olivia.bennett@email.com",
      test: "Data Science",
      status: "In Progress",
      login: "2024-01-16 02:30 PM",
    },
    {
      name: "Noah Carter",
      email: "noah.carter@email.com",
      test: "Product Management",
      status: "Not Started",
      login: "Never Logged In",
    },
    {
      name: "Ava Davis",
      email: "ava.davis@email.com",
      test: "UX Design",
      status: "Completed",
      login: "2024-01-14 09:45 AM",
    },
    {
      name: "Liam Evans",
      email: "liam.evans@email.com",
      test: "Marketing",
      status: "In Progress",
      login: "2024-01-15 01:15 PM",
    },
    {
      name: "Sophia Foster",
      email: "sophia.foster@email.com",
      test: "Sales",
      status: "Not Started",
      login: "Never Logged In",
    },
    {
      name: "Jackson Green",
      email: "jackson.green@email.com",
      test: "Finance",
      status: "Completed",
      login: "2024-01-13 11:20 AM",
    },
    {
      name: "Isabella Hayes",
      email: "isabella.hayes@email.com",
      test: "HR",
      status: "In Progress",
      login: "2024-01-14 03:50 PM",
    },
    {
      name: "Aiden Ingram",
      email: "aiden.ingram@email.com",
      test: "Operations",
      status: "Not Started",
      login: "Never Logged In",
    },
    {
      name: "Mia Jenkins",
      email: "mia.jenkins@email.com",
      test: "Legal",
      status: "Completed",
      login: "2024-01-12 08:00 AM",
    },
  ];

  const statusBadge = (status) => {
    let colors = "";
    if (status === "Completed") colors = "bg-green-100 text-green-800";
    else if (status === "In Progress") colors = "bg-blue-100 text-blue-800";
    else colors = "bg-gray-200 text-gray-700";

    return (
      <span
        className={`px-3 py-1 rounded-full text-sm font-medium ${colors}`}
      >
        {status}
      </span>
    );
  };

  return (
    <div className=" font-inter bg-white rounded-lg ">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Candidates</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          Add Candidate
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search
            className="absolute left-3 top-2.5 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search candidate"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-3 py-2 border border-gray-300 rounded-lg w-full"
          />
        </div>

        {/* Filters */}
        <button className="flex items-center gap-1 bg-gray-200 text-gray-700 px-3 py-2 rounded-lg">
          Status <ChevronDown size={16} />
        </button>
        <button className="flex items-center gap-1 bg-gray-200 text-gray-700 px-3 py-2 rounded-lg">
          Test <ChevronDown size={16} />
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-none rounded">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="p-3">Candidate</th>
              <th className="p-3">Email</th>
              <th className="p-3">Test</th>
              <th className="p-3">Status</th>
              <th className="p-3">Login History</th>
            </tr>
          </thead>
          <tbody>
            {candidates
              .filter((c) =>
                c.name.toLowerCase().includes(search.toLowerCase())
              )
              .map((c, i) => (
                <tr key={i} className="border-b border-b-gray-300">
                  <td className="p-3 whitespace-nowrap">{c.name}</td>
                  <td className="p-3 whitespace-nowrap text-blue-600">
                    {c.email}
                  </td>
                  <td className="p-3 whitespace-nowrap">{c.test}</td>
                  <td className="p-3 whitespace-nowrap">
                    {statusBadge(c.status)}
                  </td>
                  <td className="p-3 whitespace-nowrap">{c.login}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}