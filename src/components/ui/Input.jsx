import { forwardRef, useId } from 'react'

export const Input = forwardRef(function Input(
  {
    label,
    error,
    helper,
    className = '',
    containerClassName = '',
    type = 'text',
    ...rest
  },
  ref
) {
  const id = useId()
  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={rest.id || id}
          className="block text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={rest.id || id}
        type={type}
        aria-invalid={!!error}
        aria-describedby={error || helper ? `${id}-desc` : undefined}
        className={`w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-800 border text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors ${
          error
            ? 'border-rose-400 focus:ring-rose-500'
            : 'border-slate-200 dark:border-slate-700'
        } ${className}`}
        {...rest}
      />
      {(error || helper) && (
        <p
          id={`${id}-desc`}
          className={`text-xs ${
            error
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {error || helper}
        </p>
      )}
    </div>
  )
})

export function Textarea({
  label,
  error,
  helper,
  className = '',
  containerClassName = '',
  rows = 3,
  ...rest
}) {
  const id = useId()
  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={rest.id || id}
          className="block text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <textarea
        id={rest.id || id}
        rows={rows}
        aria-invalid={!!error}
        aria-describedby={error || helper ? `${id}-desc` : undefined}
        className={`w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors resize-y ${
          error
            ? 'border-rose-400 focus:ring-rose-500'
            : 'border-slate-200 dark:border-slate-700'
        } ${className}`}
        {...rest}
      />
      {(error || helper) && (
        <p
          id={`${id}-desc`}
          className={`text-xs ${
            error
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {error || helper}
        </p>
      )}
    </div>
  )
}