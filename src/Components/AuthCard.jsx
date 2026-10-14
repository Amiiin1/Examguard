import { Link } from 'react-router-dom'
import Logo from './Logo'

export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left info panel (hidden on small screens) */}
      <div className="bg-grid relative hidden flex-col justify-between overflow-hidden bg-ink-900 p-12 text-white lg:flex">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-brand-600/30 blur-3xl" />
        <Link to="/" className="relative">
          <Logo dark />
        </Link>
        <div className="relative">
          <h2 className="text-3xl font-extrabold leading-tight">
            Fair exams.
            <span className="block text-cyan-400">Trusted results.</span>
          </h2>
          <ul className="mt-6 space-y-3 text-sm text-slate-300">
            <li>📷 Live webcam monitoring</li>
            <li>🪟 Tab-switch detection</li>
            <li>🔒 Forced fullscreen mode</li>
            <li>📊 Automatic violation reports</li>
          </ul>
        </div>
        <p className="relative text-xs text-slate-500">ExamGuard · Graduation Project</p>
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link to="/"><Logo /></Link>
          </div>
          <h1 className="text-2xl font-bold text-ink-900">{title}</h1>
          {subtitle && <p className="mb-6 mt-1 text-sm text-slate-500">{subtitle}</p>}
          {children}
          {footer && <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>}
        </div>
      </div>
    </div>
  )
}