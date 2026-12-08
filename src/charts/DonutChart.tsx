import { useEffect, useMemo, useRef, useState } from 'react'
import { select } from 'd3-selection'
import { scaleOrdinal } from 'd3-scale'
import { arc, pie, type PieArcDatum } from 'd3-shape'
import { sum } from 'd3-array'
import { format } from 'd3-format'
import type { TrafficSource } from '../types'
import { useChartDimensions } from '../hooks/useChartDimensions'
import { layer } from './layer'
import { CATEGORY_COLORS } from './colors'
import Legend from './Legend'
import Tooltip, { type TooltipData } from './Tooltip'

const MARGIN = { top: 8, right: 8, bottom: 8, left: 8 }
const formatPercent = format('.0%')

interface DonutChartProps {
  data: TrafficSource[]
}

export default function DonutChart({ data }: DonutChartProps) {
  const [containerRef, dims] = useChartDimensions<HTMLDivElement>(MARGIN)
  const svgRef = useRef<SVGSVGElement>(null)
  const [tooltip, setTooltip] = useState<TooltipData | null>(null)

  const total = useMemo(() => sum(data, (d) => d.value), [data])
  const color = useMemo(
    () =>
      scaleOrdinal<string, string>()
        .domain(data.map((d) => d.category))
        .range(CATEGORY_COLORS),
    [data],
  )

  useEffect(() => {
    const { width, height, innerWidth, innerHeight } = dims
    if (!svgRef.current || innerWidth === 0 || innerHeight === 0) return

    const radius = Math.min(innerWidth, innerHeight) / 2
    const share = (d: TrafficSource) => formatPercent(d.value / total)

    const svg = select(svgRef.current)
    const plot = layer(svg, 'plot').attr('transform', `translate(${width / 2},${height / 2})`)

    const slices = pie<TrafficSource>()
      .value((d) => d.value)
      .sort(null)(data)
    const slicePath = arc<PieArcDatum<TrafficSource>>()
      .innerRadius(radius * 0.6)
      .outerRadius(radius)
      .padAngle(0.01)
      .cornerRadius(2)

    plot
      .selectAll<SVGPathElement, PieArcDatum<TrafficSource>>('path.slice')
      .data(slices, (d) => d.data.category)
      .join('path')
      .attr(
        'class',
        'slice cursor-pointer stroke-white stroke-2 outline-none hover:opacity-80 focus-visible:opacity-80 focus-visible:stroke-slate-900',
      )
      .attr('fill', (d) => color(d.data.category))
      .attr('d', slicePath)
      .attr('tabindex', 0)
      .attr('role', 'img')
      .attr('aria-label', (d) => `${d.data.category}: ${d.data.value} (${share(d.data)})`)
      .on('pointerenter focus', (_, d) => {
        const [cx, cy] = slicePath.centroid(d)
        setTooltip({
          x: width / 2 + cx,
          y: height / 2 + cy - 8,
          title: d.data.category,
          lines: [`Value: ${d.data.value}`, `Share: ${share(d.data)}`],
        })
      })
      .on('pointerleave blur', () => setTooltip(null))

    plot
      .selectAll<SVGTextElement, PieArcDatum<TrafficSource>>('text.share')
      .data(
        slices.filter((d) => d.endAngle - d.startAngle > 0.3),
        (d) => d.data.category,
      )
      .join('text')
      .attr('class', 'share pointer-events-none fill-white text-xs font-semibold')
      .attr('aria-hidden', 'true')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('transform', (d) => `translate(${slicePath.centroid(d)})`)
      .text((d) => share(d.data))
  }, [data, dims, color, total])

  return (
    <div>
      <div ref={containerRef} className="relative h-64">
        <svg
          ref={svgRef}
          role="group"
          aria-label="Donut chart of website traffic share by channel"
          className="h-full w-full overflow-visible"
        />
        <Tooltip data={tooltip} containerWidth={dims.width} />
      </div>
      <Legend
        items={data.map((d) => ({
          label: d.category,
          color: color(d.category),
          value: formatPercent(d.value / total),
        }))}
      />
    </div>
  )
}
