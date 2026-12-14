export default function Card({ className = '', children, ...rest }) {
  return (
    <div
      className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-card ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}