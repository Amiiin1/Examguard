const roles = [
  { value: 'student', icon: '🎓', title: 'Student', text: 'Take exams' },
  { value: 'instructor', icon: '👨‍🏫', title: 'Instructor', text: 'Create & monitor exams' },
]

export default function RoleSelector({ value, onChange }) {
  return (
    <div className="mb-4">
      <p className="mb-1 block text-sm font-medium text-gray-700">I am a</p>
      <div className="grid grid-cols-2 gap-3">
        {roles.map((r) => (
          <button
            key={r.value}
            type="button"
            onClick={() => onChange(r.value)}
            className={`rounded-xl border-2 p-3 text-left transition ${
              value === r.value
                ? 'border-brand-600 bg-brand-50'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <span className="text-2xl">{r.icon}</span>
            <p className="mt-1 text-sm font-semibold text-ink-900">{r.title}</p>
            <p className="text-xs text-slate-500">{r.text}</p>
          </button>
        ))}
      </div>
    </div>
  )
}