import { useEffect, useRef, useState } from 'react'
import { select } from 'd3-selection'
import 'd3-transition'
import { scaleBand, scaleLinear } from 'd3-scale'
import { axisBottom, axisLeft } from 'd3-axis'
import { max } from 'd3-array'
import type { CategorySales } from '../types'
import { useChartDimensions } from '../hooks/useChartDimensions'
import { layer } from './layer'
import Tooltip, { type TooltipData } from './Tooltip'

const MARGIN = { top: 24, right: 8, bottom: 76, left: 56 }

interface BarChartProps {
  data: CategorySales[]
}

export default function BarChart({ data }: BarChartProps) {
  const [containerRef, dims] = useChartDimensions<HTMLDivElement>(MARGIN)
  const svgRef = useRef<SVGSVGElement>(null)
  const [tooltip, setTooltip] = useState<TooltipData | null>(null)

  useEffect(() => {
    const { innerWidth, innerHeight, margin } = dims
    if (!svgRef.current || innerWidth === 0 || innerHeight === 0) return

    const svg = select(svgRef.current)
    const plot = layer(svg, 'plot').attr('transform', `translate(${margin.left},${margin.top})`)

    const x = scaleBand<string>()
      .domain(data.map((d) => d.category))
      .range([0, innerWidth])
      .padding(0.25)
    const y = scaleLinear()
      .domain([0, max(data, (d) => d.sales) ?? 0])
      .nice()
      .range([innerHeight, 0])
    const barX = (d: CategorySales) => x(d.category) ?? 0
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700
    const rotateLabels = x.bandwidth() < 56

    layer(plot, 'x-axis')
      .classed('text-xs text-slate-600', true)
      .attr('transform', `translate(0,${innerHeight})`)
      .call(axisBottom(x).tickSizeOuter(0))
      .selectAll('text')
      .attr('text-anchor', rotateLabels ? 'end' : 'middle')
      .attr('transform', rotateLabels ? 'rotate(-40)' : null)
      .attr('dx', rotateLabels ? '-0.6em' : null)
      .attr('dy', rotateLabels ? '0.15em' : '0.71em')

    layer(plot, 'y-axis')
      .classed('text-xs text-slate-600', true)
      .call(axisLeft(y).ticks(5))
      .call((g) => g.select('.domain').remove())

    svg
      .selectAll('text.axis-label')
      .data([
        {
          text: 'Units sold',
          transform: `translate(16,${margin.top + innerHeight / 2}) rotate(-90)`,
        },
        {
          text: 'Product category',
          transform: `translate(${margin.left + innerWidth / 2},${margin.top + innerHeight + (rotateLabels ? 70 : 44)})`,
        },
      ])
      .join('text')
      .attr('class', 'axis-label fill-slate-600 text-xs')
      .attr('text-anchor', 'middle')
      .attr('transform', (d) => d.transform)
      .text((d) => d.text)

    plot
      .selectAll<SVGRectElement, CategorySales>('rect.bar')
      .data(data, (d) => d.category)
      .join(
        (enter) =>
          enter
            .append('rect')
            .attr(
              'class',
              'bar cursor-pointer fill-blue-600 outline-none hover:fill-blue-800 focus-visible:fill-blue-800 focus-visible:stroke-slate-900 focus-visible:stroke-2',
            )
            .attr('tabindex', 0)
            .attr('role', 'img')
            .attr('y', innerHeight)
            .attr('height', 0)
            .call((bars) =>
              bars
                .transition()
                .duration(duration)
                .delay((_, i) => i * 40)
                .attr('y', (d) => y(d.sales))
                .attr('height', (d) => innerHeight - y(d.sales)),
            ),
        (update) =>
          update
            .interrupt()
            .attr('y', (d) => y(d.sales))
            .attr('height', (d) => innerHeight - y(d.sales)),
      )
      .attr('x', barX)
      .attr('width', x.bandwidth())
      .attr('aria-label', (d) => `${d.category}: ${d.sales} units`)
      .on('pointerenter focus', (_, d) =>
        setTooltip({
          x: margin.left + barX(d) + x.bandwidth() / 2,
          y: margin.top + y(d.sales) - 18,
          title: d.category,
          lines: [`${d.sales} units sold`],
        }),
      )
      .on('pointerleave blur', () => setTooltip(null))

    plot
      .selectAll<SVGTextElement, CategorySales>('text.value')
      .data(data, (d) => d.category)
      .join((enter) =>
        enter
          .append('text')
          .attr('class', 'value pointer-events-none fill-slate-700 text-[11px]')
          .attr('aria-hidden', 'true')
          .attr('text-anchor', 'middle')
          .attr('opacity', 0)
          .call((labels) =>
            labels
              .transition()
              .duration(duration / 2)
              .delay((_, i) => duration / 2 + i * 40)
              .attr('opacity', 1),
          ),
      )
      .attr('x', (d) => barX(d) + x.bandwidth() / 2)
      .attr('y', (d) => y(d.sales) - 6)
      .text((d) => d.sales)

    return () => {
      svg.selectAll('*').interrupt()
    }
  }, [data, dims])

  return (
    <div ref={containerRef} className="relative h-80">
      <svg
        ref={svgRef}
        role="group"
        aria-label="Bar chart of units sold per product category"
        className="h-full w-full overflow-visible"
      />
      <Tooltip data={tooltip} containerWidth={dims.width} />
    </div>
  )
}
