import { Link } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'

const features = [
  { icon: '📷', title: 'Webcam proctoring', text: 'The camera stays on during the exam, and covering it is flagged automatically.' },
  { icon: '🔒', title: 'Fullscreen lock', text: 'Leaving fullscreen pauses the exam view and records a violation.' },
  { icon: '🪟', title: 'Tab switch detection', text: 'Every tab or window change is logged with a timestamp.' },
  { icon: '🔀', title: 'Randomized exams', text: 'Questions and answers are shuffled for every student.' },
  { icon: '🚫', title: 'Copy & paste blocking', text: 'Copy, paste, right-click and dev-tools shortcuts are blocked and logged.' },
  { icon: '📊', title: 'Instant reports', text: 'Instructors see scores and a violation timeline for each student.' },
]

const steps = [
  { n: '1', title: 'Create the exam', text: 'The instructor adds questions and sets the time limit.' },
  { n: '2', title: 'Students take it', text: 'Students join in a monitored, fullscreen environment.' },
  { n: '3', title: 'Review results', text: 'Scores and flagged events appear on the instructor dashboard.' },
]

export default function HomePage() {
  const { user } = useAuth()

  return (
    <div>
      {/* HERO */}
      <section className="bg-grid relative overflow-hidden bg-ink-900 text-white">
        <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span className="glass inline-block rounded-full px-3 py-1 text-xs font-medium text-cyan-300">
              🛡️ Secure university exams
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight md:text-5xl">
              Fair exams.
              <span className="block text-cyan-400">Zero compromise.</span>
            </h1>
            <p className="mt-5 max-w-md text-slate-300">
              ExamGuard monitors every exam session with smart proctoring, so universities can trust every result.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {user ? (
                <Link to="/dashboard" className="rounded-lg bg-brand-600 px-6 py-3 text-sm font-semibold hover:bg-brand-500">
                  Go to dashboard
                </Link>
              ) : (
                <>
                  <Link to="/signup" className="rounded-lg bg-brand-600 px-6 py-3 text-sm font-semibold hover:bg-brand-500">
                    Get started
                  </Link>
                  <Link to="/login" className="glass rounded-lg px-6 py-3 text-sm font-semibold hover:bg-white/10">
                    Log in
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Decorative "live monitoring" card */}
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold">Live monitoring</span>
              <span className="flex items-center gap-2 text-green-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" /> 42 students online
              </span>
            </div>
            <ul className="mt-4 space-y-3 text-sm">
              {[
                ['Ahmed Hassan', 'Normal', 'text-green-400'],
                ['Sara Ali', '1 tab switch', 'text-amber-400'],
                ['Omar Khaled', 'Camera covered', 'text-red-400'],
                ['Mona Samir', 'Normal', 'text-green-400'],
              ].map(([name, status, color]) => (
                <li key={name} className="flex items-center justify-between rounded-lg bg-white/5 px-4 py-3">
                  <span>{name}</span>
                  <span className={`text-xs font-medium ${color}`}>{status}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-center text-3xl font-bold text-ink-900">Everything you need to prevent cheating</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-500">
          Multiple layers of protection working together during every exam.
        </p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-2xl">{f.icon}</div>
              <h3 className="mt-4 font-semibold text-ink-900">{f.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold text-ink-900">How it works</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-lg font-bold text-white">
                  {s.n}
                </div>
                <h3 className="mt-4 font-semibold text-ink-900">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-ink-900 py-8 text-center text-sm text-slate-400">
        © {new Date().getFullYear()} ExamGuard · Graduation Project
      </footer>
    </div>
  )
}