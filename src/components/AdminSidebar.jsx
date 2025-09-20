// src/components/Sidebar.jsx

import { NavLink } from 'react-router-dom';
import {
  FaTachometerAlt,
  FaQuestionCircle,
  FaFolderOpen,
  FaUsers,
  FaChartLine,
  FaCog,
  FaUser,
  FaHeartbeat, // use this if staying with Font Awesome
} from 'react-icons/fa';
import { MdMonitorHeart } from 'react-icons/md'; // use this for Material-style icon

const navItems = [
  { name: 'Dashboard', icon: <FaTachometerAlt />, path: '/admin/Dashboard' },
  { name: 'Test Managemet', icon: <FaQuestionCircle />, path: '/admin/TestManagement' },
  { name: 'Question Bank', icon: <FaFolderOpen />, path: '/admin/QuestionBank' },
  { name: 'Candidates', icon: <FaUsers />, path: '/admin/Candidates' },
  { name: 'Test Monitoring', icon: <MdMonitorHeart />, path: '/admin/TestMonitoring' },
  { name: 'Test Results', icon: <FaChartLine />, path: '/admin/TestResults' },
  { name: 'Settings', icon: <FaCog />, path: '/admin/Settings' },
  { name: 'Profile', icon: <FaUser />, path: '/admin/profile' },
];

export default function Sidebar() {
  return (
    <div className="w-64 h-screen bg-slate-900 text-white flex flex-col p-4 space-y-4">
      <h1 className="text-2xl font-bold mb-6 text-blue-100">Admin Panel</h1>
      
      <nav className="flex flex-col space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-2 rounded-md transition-colors ${
                isActive
                  ? 'bg-blue-700 text-white font-medium'
                  : 'hover:bg-blue-600 hover:text-white text-blue-100'
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}