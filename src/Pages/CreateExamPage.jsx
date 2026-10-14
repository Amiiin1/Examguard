import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'
import { useExams } from '../Context/ExamContext'
import InputField from '../Components/InputField'
import Button from '../Components/Button'
import Alert from '../Components/Alert'

const newQuestion = () => ({
  id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  text: '',
  options: ['', '', '', ''],
  correct: 0,
})

const fieldClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200'

export default function CreateExamPage() {
  const { user } = useAuth()
  const { addExam } = useExams()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [course, setCourse] = useState('')
  const [duration, setDuration] = useState(30)
  const [questions, setQuestions] = useState([newQuestion()])
  const [error, setError] = useState('')

  const updateQuestion = (id, changes) =>
    setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, ...changes } : q)))

  const updateOption = (id, index, value) =>
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === id ? { ...q, options: q.options.map((o, i) => (i === index ? value : o)) } : q,
      ),
    )

  const removeQuestion = (id) =>
    setQuestions((qs) => (qs.length > 1 ? qs.filter((q) => q.id !== id) : qs))

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!title.trim()) return setError('Exam title is required.')
    if (!duration || duration < 1 || duration > 300) return setError('Duration must be between 1 and 300 minutes.')

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]
      if (!q.text.trim()) return setError(`Question ${i + 1} is missing its text.`)
      if (q.options.some((o) => !o.trim())) return setError(`Question ${i + 1} needs all 4 options filled in.`)
    }

    addExam({
      title: title.trim(),
      course: course.trim(),
      duration: Number(duration),
      createdBy: user.id,
      createdByName: user.name,
      questions,
    })
    navigate('/instructor')
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/instructor" className="text-sm text-brand-600 hover:underline">← Back to dashboard</Link>
      <h1 className="mt-2 text-2xl font-bold text-ink-900">Create a new exam</h1>

      <form onSubmit={handleSubmit} className="mt-6">
        <Alert message={error} />

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <InputField label="Exam title" id="title" value={title} onChange={(e) => { setTitle(e.target.value); setError('') }} placeholder="e.g. Data Structures Final" />
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField label="Course code" id="course" value={course} onChange={(e) => setCourse(e.target.value)} placeholder="e.g. CS201" />
            <InputField label="Duration (minutes)" id="duration" type="number" value={duration} onChange={(e) => { setDuration(e.target.value); setError('') }} />
          </div>
        </div>

        <h2 className="mb-3 mt-8 text-lg font-bold text-ink-900">Questions ({questions.length})</h2>

        <div className="space-y-5">
          {questions.map((q, qi) => (
            <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold text-ink-900">Question {qi + 1}</h3>
                {questions.length > 1 && (
                  <button type="button" onClick={() => removeQuestion(q.id)} className="text-xs font-medium text-red-600 hover:underline">
                    Remove
                  </button>
                )}
              </div>

              <textarea
                rows="2"
                value={q.text}
                onChange={(e) => { updateQuestion(q.id, { text: e.target.value }); setError('') }}
                placeholder="Type the question here..."
                className={fieldClass}
              />

              <p className="mb-2 mt-4 text-xs font-medium text-slate-500">
                Options: select the radio button next to the correct answer
              </p>
              <div className="space-y-2">
                {q.options.map((opt, oi) => (
                  <div key={oi} className="flex items-center gap-3">
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={q.correct === oi}
                      onChange={() => updateQuestion(q.id, { correct: oi })}
                      className="h-4 w-4 accent-brand-600"
                    />
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => { updateOption(q.id, oi, e.target.value); setError('') }}
                      placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                      className={fieldClass}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="secondary" fullWidth={false} onClick={() => setQuestions((qs) => [...qs, newQuestion()])}>
            + Add question
          </Button>
          <Button type="submit" fullWidth={false}>Save exam</Button>
        </div>
      </form>
    </div>
  )
}