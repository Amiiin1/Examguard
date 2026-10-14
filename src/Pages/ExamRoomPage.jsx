import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'
import { useExams } from '../Context/ExamContext'
import Logo from '../Components/Logo'
import Button from '../Components/Button'
import Alert from '../Components/Alert'
import Badge from '../Components/Badge'
import ConfirmModal from '../Components/ConfirmModal'
import { shuffle, formatTime, percent, getStatus } from '../utils/helpers'

const MAX_VIOLATIONS = 5 // the exam auto-submits when this is reached

export default function ExamRoomPage() {
  const { examId } = useParams()
  const { user } = useAuth()
  const { exams, submissions, addSubmission } = useExams()

  const exam = exams.find((e) => e.id === examId)
  const alreadyDone = submissions.find((s) => s.examId === examId && s.studentId === user.id)

  const [phase, setPhase] = useState('intro') // intro | running | finished
  const [questions, setQuestions] = useState([])
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState({})
  const [violations, setViolations] = useState([])
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [error, setError] = useState('')
  const [starting, setStarting] = useState(false)
  const [needsFullscreen, setNeedsFullscreen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [banner, setBanner] = useState('')
  const [result, setResult] = useState(null)

  // Refs hold the latest values for event listeners (they never go stale)
  const phaseRef = useRef('intro')
  const answersRef = useRef({})
  const violationsRef = useRef([])
  const questionsRef = useRef([])
  const streamRef = useRef(null)
  const videoRef = useRef(null)
  const lastViolationRef = useRef({ type: '', time: 0 })
  const submittedRef = useRef(false)

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => {
      t.onended = null
      t.stop()
    })
    streamRef.current = null
  }, [])

  // ---------- Record a violation ----------
  const logViolation = useCallback((type) => {
    if (phaseRef.current !== 'running') return

    // Ignore the same violation repeated within 1.5 seconds
    const now = Date.now()
    if (lastViolationRef.current.type === type && now - lastViolationRef.current.time < 1500) return
    lastViolationRef.current = { type, time: now }

    violationsRef.current = [...violationsRef.current, { type, time: new Date().toISOString() }]
    setViolations(violationsRef.current)
    setBanner(type)
  }, [])

  // ---------- Submit the exam ----------
  const submit = useCallback(
    (auto = false) => {
      if (submittedRef.current || !exam) return
      submittedRef.current = true
      phaseRef.current = 'finished'

      const qs = questionsRef.current
      const score = qs.filter((q) => answersRef.current[q.id] === q.correct).length

      const saved = addSubmission({
        examId: exam.id,
        examTitle: exam.title,
        studentId: user.id,
        studentName: user.name,
        score,
        total: qs.length,
        violations: violationsRef.current,
        autoSubmitted: auto,
        submittedAt: new Date().toISOString(),
      })

      stopCamera()
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      setConfirmOpen(false)
      setNeedsFullscreen(false)
      setResult(saved)
      setPhase('finished')
    },
    [exam, user, addSubmission, stopCamera],
  )

  // ---------- Start the exam: fullscreen + camera ----------
  const startExam = async () => {
    setError('')
    setStarting(true)
    try {
      // Fullscreen first, because it must come directly from the button click
      try {
        await document.documentElement.requestFullscreen()
      } catch {
        throw new Error('Fullscreen is required for this exam. Please allow it and try again.')
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Your browser does not support camera access.')
      }
      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })

      // Shuffle the questions AND the answer options for this student
      const prepared = shuffle(exam.questions).map((q) => ({
        ...q,
        choices: shuffle(q.options.map((text, index) => ({ text, index }))),
      }))

      streamRef.current = media
      media.getVideoTracks().forEach((t) => {
        t.onended = () => logViolation('Camera disconnected')
      })

      questionsRef.current = prepared
      answersRef.current = {}
      violationsRef.current = []
      lastViolationRef.current = { type: '', time: 0 }
      phaseRef.current = 'running'

      setQuestions(prepared)
      setAnswers({})
      setViolations([])
      setCurrent(0)
      setSecondsLeft(exam.duration * 60)
      setPhase('running')
    } catch (err) {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      if (err.name === 'NotAllowedError') {
        setError('Camera permission was denied. Allow camera access in the browser address bar and try again.')
      } else if (err.name === 'NotFoundError') {
        setError('No camera was found on this device. A camera is required for this exam.')
      } else {
        setError(err.message || 'Could not start the exam.')
      }
    } finally {
      setStarting(false)
    }
  }

  const selectAnswer = (questionId, originalIndex) => {
    answersRef.current = { ...answersRef.current, [questionId]: originalIndex }
    setAnswers(answersRef.current)
  }

  // Connect the camera stream to the <video> element
  const attachVideo = (el) => {
    videoRef.current = el
    if (el && streamRef.current && el.srcObject !== streamRef.current) {
      el.srcObject = streamRef.current
    }
  }

  // ---------- Timer ----------
  useEffect(() => {
    if (phase !== 'running') return
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearInterval(id)
  }, [phase])

  useEffect(() => {
    if (phase === 'running' && secondsLeft <= 0) submit(true)
  }, [secondsLeft, phase, submit])

  // ---------- Auto-submit after too many violations ----------
  useEffect(() => {
    if (phase === 'running' && violations.length >= MAX_VIOLATIONS) submit(true)
  }, [violations, phase, submit])

  // ---------- Hide the warning banner after 6 seconds ----------
  useEffect(() => {
    if (!banner) return
    const id = setTimeout(() => setBanner(''), 6000)
    return () => clearTimeout(id)
  }, [banner])

  // ---------- Anti-cheating listeners ----------
  useEffect(() => {
    if (phase !== 'running') return

    const onVisibility = () => {
      if (document.hidden) logViolation('Switched tab or window')
    }
    const onBlur = () => logViolation('Switched tab or window')

    const onFullscreen = () => {
      if (!document.fullscreenElement) {
        logViolation('Exited fullscreen')
        setNeedsFullscreen(true)
      } else {
        setNeedsFullscreen(false)
      }
    }

    const blocker = (label) => (e) => {
      e.preventDefault()
      logViolation(label)
    }
    const onCopy = blocker('Copy attempt')
    const onCut = blocker('Cut attempt')
    const onPaste = blocker('Paste attempt')
    const onContext = blocker('Right-click attempt')

    const onKeyDown = (e) => {
      const key = e.key.toLowerCase()
      const devTools = e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['i', 'j', 'c'].includes(key))
      const shortcut = e.ctrlKey && ['c', 'v', 'x', 'u', 'p', 's'].includes(key)
      if (devTools || shortcut) {
        e.preventDefault()
        logViolation('Blocked keyboard shortcut')
      }
    }

    const onBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('blur', onBlur)
    document.addEventListener('fullscreenchange', onFullscreen)
    document.addEventListener('copy', onCopy)
    document.addEventListener('cut', onCut)
    document.addEventListener('paste', onPaste)
    document.addEventListener('contextmenu', onContext)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('beforeunload', onBeforeUnload)

    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('blur', onBlur)
      document.removeEventListener('fullscreenchange', onFullscreen)
      document.removeEventListener('copy', onCopy)
      document.removeEventListener('cut', onCut)
      document.removeEventListener('paste', onPaste)
      document.removeEventListener('contextmenu', onContext)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('beforeunload', onBeforeUnload)
    }
  }, [phase, logViolation])

  // ---------- Camera covered / too dark check (every 3 seconds) ----------
  useEffect(() => {
    if (phase !== 'running') return

    const canvas = document.createElement('canvas')
    canvas.width = 32
    canvas.height = 24
    const ctx = canvas.getContext('2d', { willReadFrequently: true })

    const id = setInterval(() => {
      const video = videoRef.current
      if (!video || video.readyState < 2) return
      ctx.drawImage(video, 0, 0, 32, 24)
      const data = ctx.getImageData(0, 0, 32, 24).data
      let sum = 0
      for (let i = 0; i < data.length; i += 4) {
        sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
      }
      const brightness = sum / (data.length / 4)
      if (brightness < 12) logViolation('Camera covered or too dark')
    }, 3000)

    return () => clearInterval(id)
  }, [phase, logViolation])

  // ---------- Clean up if the page is left ----------
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    }
  }, [])

  // =================== SCREENS ===================

  // 1) Finished: show the result
  if (phase === 'finished' && result) {
    const status = getStatus(result.violations.length)
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
          <div className="text-5xl">{result.autoSubmitted ? '⏹️' : '🎉'}</div>
          <h1 className="mt-3 text-2xl font-bold text-ink-900">Exam submitted</h1>
          {result.autoSubmitted && (
            <p className="mt-1 text-sm text-amber-600">Submitted automatically (time ended or too many violations).</p>
          )}
          <p className="mt-6 text-5xl font-extrabold text-brand-600">{percent(result.score, result.total)}%</p>
          <p className="mt-1 text-slate-500">{result.score} of {result.total} correct</p>
          <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-600">
            Violations: {result.violations.length} <Badge color={status.color}>{status.label}</Badge>
          </div>
          <Link
            to="/student"
            className="mt-8 inline-block w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Back to my exams
          </Link>
        </div>
      </div>
    )
  }

  // 2) Exam not found
  if (!exam) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3">
        <p className="text-slate-600">This exam does not exist.</p>
        <Link to="/student" className="text-brand-600 hover:underline">Back to my exams</Link>
      </div>
    )
  }

  // 3) Already taken
  if (alreadyDone) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
        <p className="text-slate-700">You have already submitted this exam. Each exam can only be taken once.</p>
        <Link to="/student" className="text-brand-600 hover:underline">Back to my exams</Link>
      </div>
    )
  }

  // 4) Intro / rules screen
  if (phase === 'intro') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
        <div className="w-full max-w-xl rounded-2xl bg-white p-8 shadow-lg">
          <Logo />
          <h1 className="mt-6 text-2xl font-bold text-ink-900">{exam.title}</h1>
          <p className="text-sm text-slate-500">{exam.course || 'General'} · {exam.questions.length} questions · {exam.duration} minutes</p>

          <div className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-semibold">Before you start, please read the rules:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Your <b>camera must stay on</b> and uncovered the whole time.</li>
              <li>The exam runs in <b>fullscreen</b>. Do not exit it.</li>
              <li>Do not switch tabs or windows.</li>
              <li>Copy, paste, right-click and developer shortcuts are blocked.</li>
              <li>Every violation is recorded. After <b>{MAX_VIOLATIONS} violations</b> the exam is submitted automatically.</li>
              <li>The timer cannot be paused.</li>
            </ul>
          </div>

          <div className="mt-5">
            <Alert message={error} />
          </div>

          <div className="flex gap-3">
            <Link
              to="/student"
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <Button loading={starting} loadingText="Starting..." onClick={startExam}>
              Enable camera & start
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // 5) The exam itself
  const q = questions[current]
  const answeredCount = Object.keys(answers).length
  const unanswered = questions.length - answeredCount
  const lowTime = secondsLeft <= 300

  return (
    <div className="flex min-h-screen select-none flex-col bg-slate-100">
      {/* Top bar */}
      <header className="flex items-center justify-between bg-ink-900 px-4 py-3 text-white">
        <div className="hidden sm:block"><Logo dark /></div>
        <p className="truncate px-4 text-sm font-medium text-slate-300">{exam.title}</p>
        <div className="flex items-center gap-4">
          <span className={`rounded-lg px-3 py-1 text-sm font-bold tabular-nums ${violations.length > 0 ? 'bg-amber-500/20 text-amber-300' : 'bg-white/10 text-slate-200'}`}>
            ⚠ {violations.length}/{MAX_VIOLATIONS}
          </span>
          <span className={`rounded-lg px-3 py-1 text-lg font-bold tabular-nums ${lowTime ? 'animate-pulse bg-red-600' : 'bg-brand-600'}`}>
            ⏱ {formatTime(secondsLeft)}
          </span>
        </div>
      </header>

      {/* Warning banner */}
      {banner && (
        <div className="bg-red-600 px-4 py-2 text-center text-sm font-semibold text-white">
          ⚠️ Violation recorded: {banner} ({violations.length}/{MAX_VIOLATIONS})
        </div>
      )}

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-6 lg:grid-cols-[1fr_300px]">
        {/* Question card */}
        <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-medium text-brand-600">Question {current + 1} of {questions.length}</p>
          <h2 className="mt-2 text-xl font-semibold text-ink-900">{q.text}</h2>

          <div className="mt-6 space-y-3">
            {q.choices.map((choice, i) => {
              const selected = answers[q.id] === choice.index
              return (
                <button
                  key={choice.index}
                  type="button"
                  onClick={() => selectAnswer(q.id, choice.index)}
                  className={`flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm transition ${
                    selected ? 'border-brand-600 bg-brand-50' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${selected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  {choice.text}
                </button>
              )
            })}
          </div>

          <div className="mt-8 flex justify-between gap-3">
            <Button variant="secondary" fullWidth={false} disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>
              ← Previous
            </Button>
            {current < questions.length - 1 ? (
              <Button fullWidth={false} onClick={() => setCurrent((c) => c + 1)}>Next →</Button>
            ) : (
              <Button variant="success" fullWidth={false} onClick={() => setConfirmOpen(true)}>Finish exam</Button>
            )}
          </div>
        </section>

        {/* Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>CAMERA</span>
              <span className="flex items-center gap-1 text-red-600">
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" /> REC
              </span>
            </div>
            <video ref={attachVideo} autoPlay muted playsInline className="aspect-video w-full -scale-x-100 rounded-lg bg-black object-cover" />
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="mb-3 text-xs font-semibold text-slate-500">
              QUESTIONS ({answeredCount}/{questions.length} answered)
            </p>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrent(i)}
                  className={`h-10 rounded-lg text-sm font-semibold transition ${
                    i === current
                      ? 'ring-2 ring-brand-600 ring-offset-2'
                      : ''
                  } ${answers[item.id] !== undefined ? 'bg-green-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <Button variant="success" onClick={() => setConfirmOpen(true)}>Submit exam</Button>
            </div>
          </div>
        </aside>
      </main>

      {/* Forced fullscreen overlay */}
      {needsFullscreen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink-900/95 px-4">
          <div className="max-w-sm text-center text-white">
            <div className="text-5xl">🔒</div>
            <h2 className="mt-3 text-xl font-bold">Fullscreen required</h2>
            <p className="mt-2 text-sm text-slate-300">
              You left fullscreen mode. This was recorded as a violation. The timer is still running.
            </p>
            <div className="mt-6">
              <Button onClick={() => document.documentElement.requestFullscreen().catch(() => {})}>
                Return to fullscreen
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        title="Submit your exam?"
        message={unanswered > 0 ? `You still have ${unanswered} unanswered question(s). You cannot change your answers after submitting.` : 'You cannot change your answers after submitting.'}
        confirmText="Submit"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => submit(false)}
      />
    </div>
  )
}