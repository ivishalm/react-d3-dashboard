import { useId, type ReactNode } from 'react'

interface ChartCardProps {
  title: string
  description: string
  className?: string
  children: ReactNode
}

export default function ChartCard({
  title,
  description,
  className = '',
  children,
}: ChartCardProps) {
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className={`rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-5 ${className}`}
    >
      <h2 id={titleId} className="text-base font-semibold text-slate-900">
        {title}
      </h2>
      <p className="mt-1 text-sm text-slate-600">{description}</p>
      <div className="mt-4">{children}</div>
    </section>
  )
}
