const styles = {
  green: 'bg-green-100 text-green-700',
  amber: 'bg-amber-100 text-amber-700',
  red: 'bg-red-100 text-red-700',
  blue: 'bg-brand-100 text-brand-700',
  gray: 'bg-slate-100 text-slate-600',
}

export default function Badge({ children, color = 'gray' }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[color]}`}>
      {children}
    </span>
  )
}