import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Navbar from '../layouts/Navbar'

export default function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [teacherCode, setTeacherCode] = useState('')
  const [showTeacherCode, setShowTeacherCode] = useState(false)
  const [error, setError] = useState('')
  const { signup, loading, clearError } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    clearError()
    
    const result = await signup({ name, email, password, teacherCode })
    if (result.success) {
      const redirectPath = result.user.role === 'teacher' ? '/teacher/Dashboard' : '/candidate/Dashboard'
      navigate(redirectPath, { replace: true })
    } else {
      setError(result.error)
    }
  }
  return (
    <>
      <Navbar />
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-white to-blue-50">
        <div className="bg-white p-10 rounded-xl shadow-md w-[350px]">
          <h2 className="text-xl font-semibold mb-4">Create Your Account</h2>
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Enter your full name"
              className="w-full px-3 py-2 mb-4 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full px-3 py-2 mb-4 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Enter your password"
              className="w-full px-3 py-2 mb-4 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
            
            {/* Teacher Code Toggle */}
            <div className="mb-4">
              <label className="flex items-center text-sm text-gray-700">
                <input
                  type="checkbox"
                  className="mr-2 rounded"
                  checked={showTeacherCode}
                  onChange={(e) => {
                    setShowTeacherCode(e.target.checked)
                    if (!e.target.checked) {
                      setTeacherCode('')
                    }
                  }}
                />
                I am a teacher (requires access code)
              </label>
            </div>
            
            {/* Teacher Access Code Field */}
            {showTeacherCode && (
              <input
                type="text"
                placeholder="Enter teacher access code"
                className="w-full px-3 py-2 mb-4 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={teacherCode}
                onChange={(e) => setTeacherCode(e.target.value)}
                required={showTeacherCode}
              />
            )}
            <button 
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              disabled={loading}
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                'Sign Up'
              )}
            </button>
          </form>
          <p className="text-sm text-center mt-4">
            Already have an account?{" "}
            <Link to="/login" className="text-blue-600 hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </>
  )
}