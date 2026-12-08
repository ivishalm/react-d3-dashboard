interface LegendItem {
  label: string
  color: string
  value?: string
}

export default function Legend({ items }: { items: LegendItem[] }) {
  return (
    <ul
      className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-3"
      aria-label="Legend"
    >
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2">
          <span
            className="h-3 w-3 shrink-0 rounded-sm"
            style={{ backgroundColor: item.color }}
            aria-hidden="true"
          />
          <span className="text-slate-700">{item.label}</span>
          {item.value && <span className="ml-auto tabular-nums text-slate-500">{item.value}</span>}
        </li>
      ))}
    </ul>
  )
}
