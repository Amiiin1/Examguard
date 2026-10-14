import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './Context/AuthContext'
import Navbar from './Components/Navbar'
import ProtectedRoute from './Components/ProtectedRoute'
import HomePage from './Pages/HomePage'
import LoginPage from './Pages/LoginPage'
import SignUpPage from './Pages/SignUpPage'
import StudentDashboard from './Pages/StudentDashboard'
import InstructorDashboard from './Pages/InstructorDashboard'
import CreateExamPage from './Pages/CreateExamPage'
import ExamReportPage from './Pages/ExamReportPage'
import ExamRoomPage from './Pages/ExamRoomPage'
import NotFoundPage from './Pages/NotFoundPage'

// Sends a logged-in user to the right dashboard for their role
function RoleHome() {
  const { user } = useAuth()
  return <Navigate to={user.role === 'instructor' ? '/instructor' : '/student'} replace />
}

export default function App() {
  const { pathname } = useLocation()

  // No navbar on the auth pages or inside the exam room
  const hideNavbar =
    pathname === '/login' || pathname === '/signup' || pathname.startsWith('/exam/')

  return (
    <div className="min-h-screen">
      {!hideNavbar && <Navbar />}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />

        <Route path="/dashboard" element={<ProtectedRoute><RoleHome /></ProtectedRoute>} />

        {/* Student only */}
        <Route path="/student" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
        <Route path="/exam/:examId" element={<ProtectedRoute role="student"><ExamRoomPage /></ProtectedRoute>} />

        {/* Instructor only */}
        <Route path="/instructor" element={<ProtectedRoute role="instructor"><InstructorDashboard /></ProtectedRoute>} />
        <Route path="/instructor/create" element={<ProtectedRoute role="instructor"><CreateExamPage /></ProtectedRoute>} />
        <Route path="/instructor/exams/:examId" element={<ProtectedRoute role="instructor"><ExamReportPage /></ProtectedRoute>} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}