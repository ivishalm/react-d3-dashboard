export interface TooltipData {
  x: number
  y: number
  title: string
  lines: string[]
}

const EDGE = 80

interface TooltipProps {
  data: TooltipData | null
  containerWidth: number
}

export default function Tooltip({ data, containerWidth }: TooltipProps) {
  if (!data) return null

  const align =
    data.x < EDGE
      ? 'translate-x-0'
      : data.x > containerWidth - EDGE
        ? '-translate-x-full'
        : '-translate-x-1/2'

  return (
    <div
      className={`pointer-events-none absolute z-10 ${align} -translate-y-full whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow-lg`}
      style={{ left: data.x, top: data.y - 8 }}
    >
      <p className="font-semibold">{data.title}</p>
      {data.lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  )
}
