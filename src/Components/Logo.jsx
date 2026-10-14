export default function Logo({ dark = false }) {
  return (
    <span className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-lg shadow-md shadow-brand-600/30">
        🛡️
      </span>
      <span className={`text-lg font-extrabold tracking-tight ${dark ? 'text-white' : 'text-ink-900'}`}>
        Exam<span className="text-brand-500">Guard</span>
      </span>
    </span>
  )
}