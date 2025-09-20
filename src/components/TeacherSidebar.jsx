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
  { name: 'Dashboard', icon: <FaTachometerAlt />, path: '/teacher/Dashboard' },
  { name: 'Test Management', icon: <FaQuestionCircle />, path: '/teacher/TestManagement' },
  { name: 'Question Bank', icon: <FaFolderOpen />, path: '/teacher/QuestionBank' },
  { name: 'Students', icon: <FaUsers />, path: '/teacher/Candidates' },
  { name: 'Test Monitoring', icon: <MdMonitorHeart />, path: '/teacher/TestMonitoring' },
  { name: 'Test Results', icon: <FaChartLine />, path: '/teacher/TestResults' },
  { name: 'Settings', icon: <FaCog />, path: '/teacher/Settings' },
  { name: 'Profile', icon: <FaUser />, path: '/teacher/Profile' },
];

export default function TeacherSidebar() {
  return (
    <div className="w-64 h-screen bg-slate-900 text-white flex flex-col p-4 space-y-4">
      <h1 className="text-2xl font-bold mb-6 text-blue-100">Teacher Panel</h1>
      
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