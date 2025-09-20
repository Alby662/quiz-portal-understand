// File: src/components/admin/Topbar.jsx
import React, { useState } from 'react'
import { UserCircle, LogOut, User } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

const Topbar = () => {
  const [showDropdown, setShowDropdown] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }
  return (
    <header className="w-full flex items-center justify-between px-6 py-4 bg-white shadow-md h-16">
      {/* Left: Logo */}
      <div className="text-2xl font-bold text-blue-600 tracking-wide">
        QuizPro
      </div>

      {/* Right: User Info */}
      <div className="relative">
        <div 
          className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 rounded-lg p-2 transition-colors"
          onClick={() => setShowDropdown(!showDropdown)}
        >
          <UserCircle className="w-9 h-9 text-gray-600" />
          <div className="leading-tight text-left">
            <span className="block font-medium text-gray-800">{user?.name || 'User'}</span>
            <span className="text-sm text-blue-500 font-light capitalize">
              {user?.role || 'Unknown'}
            </span>
          </div>
        </div>

        {/* Dropdown Menu */}
        {showDropdown && (
          <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border z-50">
            <div className="py-2">
              <button 
                className="flex items-center gap-3 w-full px-4 py-2 text-left hover:bg-gray-50 transition-colors"
                onClick={() => {
                  setShowDropdown(false)
                  const profilePath = (user?.role === 'teacher' || user?.role === 'admin') 
                    ? '/teacher/Profile' 
                    : '/candidate/Profile'
                  navigate(profilePath)
                }}
              >
                <User size={16} className="text-gray-500" />
                <span className="text-gray-700">Profile</span>
              </button>
              <button 
                className="flex items-center gap-3 w-full px-4 py-2 text-left hover:bg-gray-50 transition-colors text-red-600"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Topbar;