import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Navbar from '../layouts/Navbar'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login, demoLogin, loading, clearError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = location.state?.from?.pathname || '/'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    clearError()
    
    let result;
    // Check if it's a demo account
    if (email === 'teacher@test.com' || email === 'candidate@test.com') {
      result = await demoLogin(email)
    } else {
      result = await login(email, password)
    }
    
    if (result.success) {
      const redirectPath = (result.user.role === 'teacher' || result.user.role === 'admin') 
        ? '/teacher/Dashboard' 
        : '/candidate/Dashboard'
      navigate(redirectPath, { replace: true })
    } else {
      setError(result.error)
    }
  }
  return (
    <>
      <Navbar />
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-white to-blue-100">
        <div className="bg-white p-10 rounded-xl shadow-md w-[350px]">
          <h2 className="text-xl font-semibold mb-4">Login to Your Account</h2>
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit}>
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
            />
            <div className="text-right text-sm text-blue-600 mb-4 cursor-pointer hover:underline">Forgot Password?</div>
            <button 
              type="submit" 
              className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              disabled={loading}
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                'Login'
              )}
            </button>
          </form>
          <p className="text-sm text-center mt-4">
            No account?{" "}
            <Link to="/signup" className="text-blue-600 hover:underline">
              Create one
            </Link>
          </p>
          <div className="mt-4 p-3 bg-blue-50 rounded text-sm">
            <p className="font-semibold text-blue-800 mb-1">Demo Accounts:</p>
            <p className="text-blue-700">Teacher: teacher@test.com</p>
            <p className="text-blue-700">Candidate: candidate@test.com</p>
            <p className="text-blue-600 text-xs mt-1">Password: any</p>
            <p className="text-blue-600 text-xs mt-1">Teacher Code: teacher001</p>
          </div>
        </div>
      </div>
    </>
  )
}

export default Login