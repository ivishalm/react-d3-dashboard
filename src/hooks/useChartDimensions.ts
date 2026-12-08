import { useEffect, useMemo, useRef, useState } from 'react'

export interface Margin {
  top: number
  right: number
  bottom: number
  left: number
}

export interface ChartDimensions {
  width: number
  height: number
  innerWidth: number
  innerHeight: number
  margin: Margin
}

export function useChartDimensions<T extends HTMLElement>(margin: Margin) {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width)
      const height = Math.round(entry.contentRect.height)
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
    })

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const dimensions = useMemo<ChartDimensions>(
    () => ({
      ...size,
      margin,
      innerWidth: Math.max(0, size.width - margin.left - margin.right),
      innerHeight: Math.max(0, size.height - margin.top - margin.bottom),
    }),
    [size, margin],
  )

  return [ref, dimensions] as const
}
