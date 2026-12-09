import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useExams } from '../Context/ExamContext'
import StatCard from '../Components/StatCard'
import Badge from '../Components/Badge'
import { formatDate, getStatus, percent } from '../utils/helpers'

export default function ExamReportPage() {
  const { examId } = useParams()
  const { exams, submissions } = useExams()
  const [openId, setOpenId] = useState(null)

  const exam = exams.find((e) => e.id === examId)

  if (!exam) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-slate-600">This exam no longer exists.</p>
        <Link to="/instructor" className="mt-4 inline-block text-brand-600 hover:underline">Back to dashboard</Link>
      </div>
    )
   
  }

  const subs = submissions.filter((s) => s.examId === examId)
  const average = subs.length
    ? Math.round(subs.reduce((sum, s) => sum + percent(s.score, s.total), 0) / subs.length)
    : 0
  const flagged = subs.filter((s) => s.violations.length >= 3).length

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/instructor" className="text-sm text-brand-600 hover:underline">← Back to dashboard</Link>
      <h1 className="mt-2 text-2xl font-bold text-ink-900">{exam.title}</h1>
      <p className="text-slate-500">{exam.course || 'General'} · {exam.questions.length} questions · {exam.duration} min</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon="📥" label="Submissions" value={subs.length} />
        <StatCard icon="📈" label="Average score" value={`${average}%`} />
        <StatCard icon="🚨" label="Flagged" value={flagged} />
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Violations</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Submitted</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {subs.length === 0 && (
              <tr><td colSpan="6" className="px-4 py-6 text-center text-slate-500">No one has taken this exam yet.</td></tr>
            )}
            {subs.map((s) => {
              const status = getStatus(s.violations.length)
              const open = openId === s.id
              return (
                <>
                  <tr key={s.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-medium text-ink-900">
                      {s.studentName}
                      {s.autoSubmitted && <span className="ml-2 text-xs text-amber-600">(auto-submitted)</span>}
                    </td>
                    <td className="px-4 py-3">{s.score}/{s.total} ({percent(s.score, s.total)}%)</td>
                    <td className="px-4 py-3">{s.violations.length}</td>
                    <td className="px-4 py-3"><Badge color={status.color}>{status.label}</Badge></td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(s.submittedAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => setOpenId(open ? null : s.id)} className="text-xs font-semibold text-brand-600 hover:underline">
                        {open ? 'Hide details' : 'Details'}
                      </button>
                    </td>
                  </tr>
                  {open && (
                    <tr key={`${s.id}-details`} className="bg-slate-50">
                      <td colSpan="6" className="px-4 py-4">
                        {s.violations.length === 0 ? (
                          <p className="text-sm text-green-700">No violations recorded. ✅</p>
                        ) : (
                          <ul className="space-y-1 text-sm">
                            {s.violations.map((v, i) => (
                              <li key={i} className="flex gap-3">
                                <span className="w-44 shrink-0 text-slate-500">{formatDate(v.time)}</span>
                                <span className="font-medium text-red-700">{v.type}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}