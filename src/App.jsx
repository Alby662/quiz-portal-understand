import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import AdminHome from './pages/admin/AdminHome'
import TeacherHome from './pages/admin/TeacherHome'
import Dashboard from './pages/admin/Dashboard'
import QuestionBank from './pages/admin/QuestionBank'
import Candidates from './pages/admin/Candidates'
import TestManagement from './pages/admin/TestManagement'
import TestMonitoring from './pages/admin/TestMonitoring'
import TestResults from './pages/admin/TestResults'
import Settings from './pages/admin/Settings'
import Profile from './pages/admin/profile'
import CandidateHome from './pages/candidate/CandidateHome'
import CandidateDashboard from './pages/candidate/Dashboard'
import TestInstructions from './pages/candidate/TestInstructions'
import AvailableTests from './pages/candidate/MyTests'
import TestInterface from './pages/candidate/TestInterface'
import TestSubmitted from './pages/candidate/TestSubmitted'
import CandidateTestResults from './pages/candidate/TestResults'
import CandidateSettings from './pages/candidate/Settings'
import CandidateProfile from './pages/candidate/Profile'


function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Teacher routes - Protected */}
          <Route path="/teacher" element={
            <ProtectedRoute requiredRole="teacher">
              <TeacherHome />
            </ProtectedRoute>
          }>
            <Route path="Dashboard" element={<Dashboard />} />
            <Route path="TestManagement" element={<TestManagement/>} />
            <Route path="QuestionBank" element={<QuestionBank />} />
            <Route path="Candidates" element={<Candidates />} />
            <Route path="TestMonitoring" element={<TestMonitoring />} />
            <Route path="TestResults" element={<TestResults />} />
            <Route path="Settings" element={<Settings />} />
            <Route path="Profile" element={<Profile />} />
          </Route>
          
          {/* Admin routes - Keep for backward compatibility */}
          <Route path="/admin" element={
            <ProtectedRoute requiredRole="admin">
              <AdminHome />
            </ProtectedRoute>
          }>
            <Route path="Dashboard" element={<Dashboard />} />
            <Route path="TestManagement" element={<TestManagement/>} />
            <Route path="QuestionBank" element={<QuestionBank />} />
            <Route path="Candidates" element={<Candidates />} />
            <Route path="TestMonitoring" element={<TestMonitoring />} />
            <Route path="TestResults" element={<TestResults />} />
            <Route path="Settings" element={<Settings />} />
            <Route path="Profile" element={<Profile />} />
          </Route>

          {/* Candidate routes - Protected */}
          <Route path="/candidate" element={
            <ProtectedRoute requiredRole="candidate">
              <CandidateHome />
            </ProtectedRoute>
          }>
            <Route path="Dashboard" element={<CandidateDashboard />} />
            <Route path="TestInstructions" element={<TestInstructions/>} />
            <Route path="MyTests" element={<AvailableTests/>} />
            <Route path="TestInterface" element={<TestInterface/>} />
            <Route path="TestSubmission" element={<TestSubmitted/>} />
            <Route path="TestResult" element={<CandidateTestResults/>} />
            <Route path="Settings" element={<CandidateSettings/>} />
            <Route path="Profile" element={<CandidateProfile />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App