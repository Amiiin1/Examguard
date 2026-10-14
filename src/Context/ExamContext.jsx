import { createContext, useCallback, useContext, useEffect, useState } from 'react'

const ExamContext = createContext(null)

const EXAMS_KEY = 'examguard_exams'
const SUBS_KEY = 'examguard_submissions'

const demoExam = {
  id: 'exam_demo',
  title: 'Computer Networks: Midterm',
  course: 'CS301',
  duration: 10, // minutes
  createdBy: 'demo',
  createdByName: 'Demo Instructor',
  createdAt: new Date().toISOString(),
  questions: [
    { id: 'd1', text: 'Which layer of the OSI model is responsible for routing packets?', options: ['Data Link', 'Network', 'Transport', 'Session'], correct: 1 },
    { id: 'd2', text: 'Which protocol is connection-oriented?', options: ['UDP', 'ICMP', 'TCP', 'ARP'], correct: 2 },
    { id: 'd3', text: 'What is the default port for HTTPS?', options: ['80', '21', '8080', '443'], correct: 3 },
    { id: 'd4', text: 'Which device operates mainly at Layer 2?', options: ['Switch', 'Router', 'Repeater', 'Firewall'], correct: 0 },
    { id: 'd5', text: 'What does DNS do?', options: ['Encrypts traffic', 'Translates domain names to IP addresses', 'Assigns IP addresses', 'Filters spam'], correct: 1 },
  ],
}

const readJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function ExamProvider({ children }) {
  const [exams, setExams] = useState(() => readJSON(EXAMS_KEY, [demoExam]))
  const [submissions, setSubmissions] = useState(() => readJSON(SUBS_KEY, []))

  // Save to the browser whenever the data changes
  useEffect(() => {
    localStorage.setItem(EXAMS_KEY, JSON.stringify(exams))
  }, [exams])

  useEffect(() => {
    localStorage.setItem(SUBS_KEY, JSON.stringify(submissions))
  }, [submissions])

  const addExam = useCallback((exam) => {
    const newExam = { ...exam, id: `exam_${Date.now()}`, createdAt: new Date().toISOString() }
    setExams((prev) => [newExam, ...prev])
    return newExam
  }, [])

  const deleteExam = useCallback((id) => {
    setExams((prev) => prev.filter((e) => e.id !== id))
    setSubmissions((prev) => prev.filter((s) => s.examId !== id))
  }, [])

  const addSubmission = useCallback((submission) => {
    const saved = { ...submission, id: `sub_${Date.now()}` }
    setSubmissions((prev) => [saved, ...prev])
    return saved
  }, [])

  return (
    <ExamContext.Provider value={{ exams, submissions, addExam, deleteExam, addSubmission }}>
      {children}
    </ExamContext.Provider>
  )
}

export function useExams() {
  const context = useContext(ExamContext)
  if (!context) throw new Error('useExams must be used inside <ExamProvider>')
  return context
}