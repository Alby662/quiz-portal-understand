// src/components/Sidebar.js
import React, { useState } from "react";
import {
  LayoutDashboard,
  BookText,
  ClipboardList,
  BarChart,
  Settings,
  User,
  LogOut,
  Brain,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function CandidateSidebar() {
  const [active, setActive] = useState("Dashboard");
  const navigate = useNavigate();

  const navItemsCandidate = [
    { name: "Dashboard", icon: <LayoutDashboard size={20} />, path: "/candidate/Dashboard" },
    { name: "Test Instructions", icon: <BookText size={20} />, path: "/candidate/TestInstructions" },
    { name: "Tests", icon: <ClipboardList size={20} />, path: "/candidate/MyTests" },
    { name: "Results", icon: <BarChart size={20} />, path: "/candidate/TestResult" },
    { name: "Settings", icon: <Settings size={20} />, path: "/candidate/Settings" },
  ];

  const navItemsAccount = [
    { name: "Profile", icon: <User size={20} />, path: "/candidate/profile" },
    { name: "Logout", icon: <LogOut size={20} />, path: "/logout" },
  ];

  const handleNavClick = (item) => {
    setActive(item.name);
    navigate(item.path);
  };

  return (
    <aside className="font-inter bg-white rounded-lg shadow-md w-64 h-screen p-4 flex flex-col justify-between md:fixed md:left-0 md:top-0 md:h-screen md:w-64">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 mb-6">
          <Brain className="text-blue-600" size={28} />
          <h1 className="text-lg font-bold text-gray-800 leading-tight">
            AI Powered Quiz Portal
          </h1>
        </div>

        {/* Candidate Portal */}
        <div>
          <p className="text-xs font-semibold text-gray-500 mb-2">Candidate Portal</p>
          <nav className="flex flex-col space-y-1">
            {navItemsCandidate.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNavClick(item)}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                  active === item.name
                    ? "bg-blue-100 text-blue-800 font-medium"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Account Section */}
      <div>
        <p className="text-xs font-semibold text-gray-500 mb-2">Account</p>
        <nav className="flex flex-col space-y-1">
          {navItemsAccount.map((item) => (
            <button
              key={item.name}
              onClick={() => handleNavClick(item)}
              className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                active === item.name
                  ? "bg-blue-100 text-blue-800 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {item.icon}
              <span>{item.name}</span>
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
}