import { useEffect, useMemo, useRef, useState } from 'react'
import { select } from 'd3-selection'
import { scaleLinear, scaleOrdinal } from 'd3-scale'
import { axisBottom, axisLeft } from 'd3-axis'
import { max } from 'd3-array'
import type { Campaign } from '../types'
import { useChartDimensions } from '../hooks/useChartDimensions'
import { layer } from './layer'
import { CATEGORY_COLORS } from './colors'
import Legend from './Legend'
import Tooltip, { type TooltipData } from './Tooltip'

const MARGIN = { top: 16, right: 16, bottom: 52, left: 56 }

interface ScatterPlotProps {
  data: Campaign[]
}

export default function ScatterPlot({ data }: ScatterPlotProps) {
  const [containerRef, dims] = useChartDimensions<HTMLDivElement>(MARGIN)
  const svgRef = useRef<SVGSVGElement>(null)
  const [tooltip, setTooltip] = useState<TooltipData | null>(null)

  const channels = useMemo(() => [...new Set(data.map((d) => d.channel))], [data])
  const color = useMemo(
    () => scaleOrdinal<string, string>().domain(channels).range(CATEGORY_COLORS),
    [channels],
  )

  useEffect(() => {
    const { innerWidth, innerHeight, margin } = dims
    if (!svgRef.current || innerWidth === 0 || innerHeight === 0) return

    const svg = select(svgRef.current)
    const plot = layer(svg, 'plot').attr('transform', `translate(${margin.left},${margin.top})`)

    const x = scaleLinear()
      .domain([0, max(data, (d) => d.adSpend) ?? 0])
      .nice()
      .range([0, innerWidth])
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
      .call(axisBottom(x).ticks(innerWidth < 400 ? 5 : 8))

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
          text: 'Advertising spend (USD thousands)',
          transform: `translate(${margin.left + innerWidth / 2},${margin.top + innerHeight + 44})`,
        },
      ])
      .join('text')
      .attr('class', 'axis-label fill-slate-600 text-xs')
      .attr('text-anchor', 'middle')
      .attr('transform', (d) => d.transform)
      .text((d) => d.text)

    plot
      .selectAll<SVGCircleElement, Campaign>('circle.campaign')
      .data(data, (d) => d.id)
      .join('circle')
      .attr(
        'class',
        'campaign cursor-pointer stroke-white stroke-[1.5] opacity-90 outline-none hover:stroke-slate-900 hover:opacity-100 focus-visible:stroke-slate-900 focus-visible:stroke-2',
      )
      .attr('fill', (d) => color(d.channel))
      .attr('cx', (d) => x(d.adSpend))
      .attr('cy', (d) => y(d.revenue))
      .attr('r', 7)
      .attr('tabindex', 0)
      .attr('role', 'img')
      .attr(
        'aria-label',
        (d) => `${d.id}, ${d.channel}: spend ${d.adSpend} thousand, revenue ${d.revenue} thousand`,
      )
      .on('pointerenter focus', (_, d) =>
        setTooltip({
          x: margin.left + x(d.adSpend),
          y: margin.top + y(d.revenue) - 10,
          title: d.id,
          lines: [`Ad spend: $${d.adSpend}k`, `Revenue: $${d.revenue}k`, `Channel: ${d.channel}`],
        }),
      )
      .on('pointerleave blur', () => setTooltip(null))
  }, [data, dims, color])

  return (
    <div>
      <div ref={containerRef} className="relative h-64">
        <svg
          ref={svgRef}
          role="group"
          aria-label="Scatter plot of advertising spend against revenue per campaign"
          className="h-full w-full overflow-visible"
        />
        <Tooltip data={tooltip} containerWidth={dims.width} />
      </div>
      <Legend items={channels.map((channel) => ({ label: channel, color: color(channel) }))} />
    </div>
  )
}
