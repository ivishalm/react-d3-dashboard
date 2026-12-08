import { useEffect, useRef, useState } from 'react'
import { pointer, select } from 'd3-selection'
import { scaleLinear, scaleTime } from 'd3-scale'
import { axisBottom, axisLeft } from 'd3-axis'
import { bisector, extent, max } from 'd3-array'
import { line } from 'd3-shape'
import { timeFormat } from 'd3-time-format'
import type { MonthlyRevenue } from '../types'
import { useChartDimensions } from '../hooks/useChartDimensions'
import { layer } from './layer'
import Tooltip, { type TooltipData } from './Tooltip'

const MARGIN = { top: 20, right: 24, bottom: 52, left: 56 }
const formatMonth = timeFormat('%b')
const formatMonthYear = timeFormat('%B %Y')
const byDate = bisector<MonthlyRevenue, Date>((d) => d.date)

interface LineChartProps {
  data: MonthlyRevenue[]
}

export default function LineChart({ data }: LineChartProps) {
  const [containerRef, dims] = useChartDimensions<HTMLDivElement>(MARGIN)
  const svgRef = useRef<SVGSVGElement>(null)
  const [tooltip, setTooltip] = useState<TooltipData | null>(null)

  useEffect(() => {
    const { innerWidth, innerHeight, margin } = dims
    const [start, end] = extent(data, (d) => d.date)
    if (!svgRef.current || innerWidth === 0 || innerHeight === 0 || !start || !end) return

    const svg = select(svgRef.current)
    const plot = layer(svg, 'plot').attr('transform', `translate(${margin.left},${margin.top})`)

    const x = scaleTime().domain([start, end]).range([0, innerWidth])
    const y = scaleLinear()
      .domain([0, max(data, (d) => d.revenue) ?? 0])
      .nice()
      .range([innerHeight, 0])

    layer(plot, 'grid')
      .classed('text-slate-200', true)
      .call(
        axisLeft(y)
          .ticks(5)
          .tickSize(-innerWidth)
          .tickFormat(() => ''),
      )
      .call((g) => g.select('.domain').remove())

    layer(plot, 'x-axis')
      .classed('text-xs text-slate-600', true)
      .attr('transform', `translate(0,${innerHeight})`)
      .call(
        axisBottom<Date>(x)
          .ticks(innerWidth < 480 ? 6 : 12)
          .tickFormat(formatMonth),
      )

    layer(plot, 'y-axis')
      .classed('text-xs text-slate-600', true)
      .call(axisLeft(y).ticks(5))
      .call((g) => g.select('.domain').remove())

    svg
      .selectAll('text.axis-label')
      .data([
        {
          text: 'Revenue (USD thousands)',
          transform: `translate(16,${margin.top + innerHeight / 2}) rotate(-90)`,
        },
        {
          text: 'Month (2025)',
          transform: `translate(${margin.left + innerWidth / 2},${margin.top + innerHeight + 44})`,
        },
      ])
      .join('text')
      .attr('class', 'axis-label fill-slate-600 text-xs')
      .attr('text-anchor', 'middle')
      .attr('transform', (d) => d.transform)
      .text((d) => d.text)

    const revenueLine = line<MonthlyRevenue>()
      .x((d) => x(d.date))
      .y((d) => y(d.revenue))

    plot
      .selectAll('path.line')
      .data([data])
      .join('path')
      .attr('class', 'line fill-none stroke-blue-600 stroke-2')
      .attr('d', revenueLine)

    const guide = layer(plot, 'guide')
      .selectAll('line')
      .data([null])
      .join('line')
      .attr('class', 'stroke-slate-400 [stroke-dasharray:4_4]')
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .attr('visibility', 'hidden')

    const overlay = layer(plot, 'overlay')
      .selectAll('rect')
      .data([null])
      .join('rect')
      .attr('class', 'fill-transparent')
      .attr('width', innerWidth)
      .attr('height', innerHeight)

    const points = plot
      .selectAll<SVGCircleElement, MonthlyRevenue>('circle.point')
      .data(data, (d) => d.date.toISOString())
      .join('circle')
      .attr(
        'class',
        'point pointer-events-none fill-white stroke-blue-600 stroke-2 outline-none focus-visible:stroke-slate-900',
      )
      .attr('tabindex', 0)
      .attr('role', 'img')
      .attr('aria-label', (d) => `${formatMonthYear(d.date)}: ${d.revenue} thousand USD`)
      .attr('cx', (d) => x(d.date))
      .attr('cy', (d) => y(d.revenue))
      .attr('r', 4)

    const showPoint = (active: MonthlyRevenue) => {
      points
        .attr('r', (d) => (d === active ? 6 : 4))
        .classed('fill-blue-600', (d) => d === active)
        .classed('fill-white', (d) => d !== active)
      guide.attr('x1', x(active.date)).attr('x2', x(active.date)).attr('visibility', 'visible')
      setTooltip({
        x: margin.left + x(active.date),
        y: margin.top + y(active.revenue) - 10,
        title: formatMonthYear(active.date),
        lines: [`Revenue: $${active.revenue}k`],
      })
    }

    const hidePoint = () => {
      points.attr('r', 4).classed('fill-blue-600', false).classed('fill-white', true)
      guide.attr('visibility', 'hidden')
      setTooltip(null)
    }

    overlay
      .on('pointermove', (event: PointerEvent) => {
        const [mouseX] = pointer(event)
        showPoint(data[byDate.center(data, x.invert(mouseX))])
      })
      .on('pointerleave', hidePoint)

    points.on('focus', (_, d) => showPoint(d)).on('blur', hidePoint)
  }, [data, dims])

  return (
    <div ref={containerRef} className="relative h-80">
      <svg
        ref={svgRef}
        role="group"
        aria-label="Line chart of monthly revenue in 2025"
        className="h-full w-full overflow-visible"
      />
      <Tooltip data={tooltip} containerWidth={dims.width} />
    </div>
  )
}
