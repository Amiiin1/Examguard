import { Link } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'
import { useExams } from '../Context/ExamContext'
import StatCard from '../Components/StatCard'
import Badge from '../Components/Badge'
import { formatDate, getStatus, percent } from '../utils/helpers'

export default function StudentDashboard() {
  const { user } = useAuth()
  const { exams, submissions } = useExams()

  const mine = submissions.filter((s) => s.studentId === user.id)
  const doneIds = new Set(mine.map((s) => s.examId))
  const average = mine.length
    ? Math.round(mine.reduce((sum, s) => sum + percent(s.score, s.total), 0) / mine.length)
    : 0

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-ink-900">Hi, {user.name} 👋</h1>
      <p className="text-slate-500">Here are your exams and results.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon="📝" label="Available exams" value={exams.length - doneIds.size} />
        <StatCard icon="✅" label="Completed" value={mine.length} />
        <StatCard icon="📈" label="Average score" value={`${average}%`} />
      </div>

      {/* Exam list */}
      <h2 className="mb-3 mt-10 text-lg font-bold text-ink-900">Exams</h2>
      {exams.length === 0 ? (
        <p className="rounded-xl bg-white p-6 text-sm text-slate-500">No exams available yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {exams.map((exam) => {
            const done = mine.find((s) => s.examId === exam.id)
            return (
              <div key={exam.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-ink-900">{exam.title}</h3>
                    <p className="text-sm text-slate-500">{exam.course || 'General'} · by {exam.createdByName}</p>
                  </div>
                  {done && <Badge color="green">Completed</Badge>}
                </div>
                <p className="mt-3 text-sm text-slate-600">
                  ⏱ {exam.duration} min · ❓ {exam.questions.length} questions
                </p>
                <div className="mt-4">
                  {done ? (
                    <p className="text-sm font-semibold text-ink-900">
                      Score: {done.score}/{done.total} ({percent(done.score, done.total)}%)
                    </p>
                  ) : (
                    <Link
                      to={`/exam/${exam.id}`}
                      className="inline-block rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                    >
                      Start exam
                    </Link>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Results table */}
      <h2 className="mb-3 mt-10 text-lg font-bold text-ink-900">My results</h2>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Exam</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Violations</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {mine.length === 0 && (
              <tr><td colSpan="5" className="px-4 py-6 text-center text-slate-500">No results yet.</td></tr>
            )}
            {mine.map((s) => {
              const status = getStatus(s.violations.length)
              return (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-ink-900">{s.examTitle}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(s.submittedAt)}</td>
                  <td className="px-4 py-3">{s.score}/{s.total} ({percent(s.score, s.total)}%)</td>
                  <td className="px-4 py-3">{s.violations.length}</td>
                  <td className="px-4 py-3"><Badge color={status.color}>{status.label}</Badge></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}