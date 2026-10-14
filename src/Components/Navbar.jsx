import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'
import Button from './Button'
import Logo from './Logo'
import Badge from './Badge'

const linkClass = ({ isActive }) =>
  `text-sm font-medium transition ${isActive ? 'text-brand-600' : 'text-slate-600 hover:text-brand-600'}`

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="sticky top-0 z-30 h-16 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <Link to="/"><Logo /></Link>

          {user?.role === 'student' && (
            <NavLink to="/student" className={linkClass}>My exams</NavLink>
          )}
          {user?.role === 'instructor' && (
            <>
              <NavLink to="/instructor" end className={linkClass}>Dashboard</NavLink>
              <NavLink to="/instructor/create" className={linkClass}>Create exam</NavLink>
            </>
          )}
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="hidden items-center gap-2 text-sm text-slate-600 sm:flex">
                {user.name}
                <Badge color="blue">{user.role}</Badge>
              </span>
              <Button variant="secondary" fullWidth={false} onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-700 hover:text-brand-600">
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}