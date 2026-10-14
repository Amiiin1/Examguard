// Returns a new shuffled copy of an array (Fisher-Yates)
export const shuffle = (array) => {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// 125 seconds -> "02:05"
export const formatTime = (totalSeconds) => {
  const s = Math.max(totalSeconds, 0)
  const m = Math.floor(s / 60).toString().padStart(2, '0')
  const sec = (s % 60).toString().padStart(2, '0')
  return `${m}:${sec}`
}

export const formatDate = (iso) =>
  new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })

export const percent = (score, total) => (total ? Math.round((score / total) * 100) : 0)

// Turns a violation count into a status label and badge color
export const getStatus = (count) => {
  if (count === 0) return { label: 'Clean', color: 'green' }
  if (count < 3) return { label: 'Needs review', color: 'amber' }
  return { label: 'Flagged', color: 'red' }
}