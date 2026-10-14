import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'
import { useExams } from '../Context/ExamContext'
import StatCard from '../Components/StatCard'
import Badge from '../Components/Badge'
import Button from '../Components/Button'
import ConfirmModal from '../Components/ConfirmModal'
import { formatDate, getStatus, percent } from '../utils/helpers'

export default function InstructorDashboard() {
  const { user } = useAuth()
  const { exams, submissions, deleteExam } = useExams()
  const [toDelete, setToDelete] = useState(null)

  const flagged = submissions.filter((s) => s.violations.length >= 3).length

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Instructor dashboard</h1>
          <p className="text-slate-500">Welcome, {user.name}.</p>
        </div>
        <Link
          to="/instructor/create"
          className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          + Create exam
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon="📝" label="Exams" value={exams.length} />
        <StatCard icon="📥" label="Submissions" value={submissions.length} />
        <StatCard icon="🚨" label="Flagged students" value={flagged} />
      </div>

      {/* Exams */}
      <h2 className="mb-3 mt-10 text-lg font-bold text-ink-900">Your exams</h2>
      <div className="space-y-3">
        {exams.length === 0 && (
          <p className="rounded-xl bg-white p-6 text-sm text-slate-500">No exams yet. Create your first one!</p>
        )}
        {exams.map((exam) => {
          const count = submissions.filter((s) => s.examId === exam.id).length
          return (
            <div key={exam.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <h3 className="font-semibold text-ink-900">{exam.title}</h3>
                <p className="text-sm text-slate-500">
                  {exam.course || 'General'} · {exam.questions.length} questions · {exam.duration} min · {count} submissions
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/instructor/exams/${exam.id}`}
                  className="rounded-lg bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100"
                >
                  View report
                </Link>
                <Button variant="danger" fullWidth={false} onClick={() => setToDelete(exam)}>
                  Delete
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent submissions */}
      <h2 className="mb-3 mt-10 text-lg font-bold text-ink-900">Recent submissions</h2>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Exam</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Violations</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Submitted</th>
            </tr>
          </thead>
          <tbody>
            {submissions.length === 0 && (
              <tr><td colSpan="6" className="px-4 py-6 text-center text-slate-500">No submissions yet.</td></tr>
            )}
            {submissions.slice(0, 8).map((s) => {
              const status = getStatus(s.violations.length)
              return (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-ink-900">{s.studentName}</td>
                  <td className="px-4 py-3">{s.examTitle}</td>
                  <td className="px-4 py-3">{percent(s.score, s.total)}%</td>
                  <td className="px-4 py-3">{s.violations.length}</td>
                  <td className="px-4 py-3"><Badge color={status.color}>{status.label}</Badge></td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(s.submittedAt)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={!!toDelete}
        danger
        title="Delete this exam?"
        message={`"${toDelete?.title}" and all its submissions will be removed.`}
        confirmText="Delete"
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          deleteExam(toDelete.id)
          setToDelete(null)
        }}
      />
    </div>
  )
}