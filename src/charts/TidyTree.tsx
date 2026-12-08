import { useEffect, useRef, useState } from 'react'
import { select } from 'd3-selection'
import 'd3-transition'
import {
  hierarchy,
  tree,
  type HierarchyNode,
  type HierarchyPointLink,
  type HierarchyPointNode,
} from 'd3-hierarchy'
import { linkHorizontal } from 'd3-shape'
import type { OrgNode } from '../types'
import { useChartDimensions, type ChartDimensions } from '../hooks/useChartDimensions'
import { layer } from './layer'

type TreeNode = HierarchyPointNode<OrgNode>

interface Point {
  x: number
  y: number
}

const MARGIN = { top: 16, right: 96, bottom: 16, left: 80 }

const idOf = (node: HierarchyNode<OrgNode>) =>
  node
    .ancestors()
    .map((a) => a.data.name)
    .reverse()
    .join('/')
const hasChildren = (node: TreeNode) => Boolean(node.data.children?.length)

const linkPath = linkHorizontal<{ source: Point; target: Point }, Point>()
  .x((p) => p.y)
  .y((p) => p.x)

interface TidyTreeProps {
  data: OrgNode
}

export default function TidyTree({ data }: TidyTreeProps) {
  const [containerRef, dims] = useChartDimensions<HTMLDivElement>(MARGIN)
  const svgRef = useRef<SVGSVGElement>(null)
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set())
  const positions = useRef(new Map<string, Point>())
  const lastDims = useRef<ChartDimensions | null>(null)

  useEffect(() => {
    const { innerWidth, innerHeight, margin } = dims
    if (!svgRef.current || innerWidth === 0 || innerHeight === 0) return

    const isToggle = lastDims.current === dims
    lastDims.current = dims
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = isToggle && !reduceMotion ? 400 : 0

    const root = hierarchy(data)
    const depthStep = innerWidth / Math.max(1, root.height)
    root.each((node) => {
      if (collapsed.has(idOf(node))) node.children = undefined
    })

    const laidOut = tree<OrgNode>().size([innerHeight, innerWidth])(root)
    laidOut.each((node) => {
      node.y = node.depth * depthStep
    })
    const nodes = laidOut.descendants()
    const links = laidOut.links()
    const current = new Map(nodes.map((n) => [idOf(n), { x: n.x, y: n.y }]))

    const enterFrom = (node: TreeNode): Point => {
      for (const ancestor of node.ancestors().slice(1)) {
        const p = positions.current.get(idOf(ancestor))
        if (p) return p
      }
      return { x: node.x, y: node.y }
    }
    const exitTo = (node: TreeNode): Point => {
      for (const ancestor of node.ancestors().slice(1)) {
        const p = current.get(idOf(ancestor))
        if (p) return p
      }
      return { x: node.x, y: node.y }
    }
    const isCollapsed = (node: TreeNode) => collapsed.has(idOf(node))
    const toggle = (id: string) =>
      setCollapsed((prev) => {
        const next = new Set(prev)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
      })

    const svg = select(svgRef.current)
    const plot = layer(svg, 'plot').attr('transform', `translate(${margin.left},${margin.top})`)

    layer(plot, 'links')
      .selectAll<SVGPathElement, HierarchyPointLink<OrgNode>>('path')
      .data(links, (d) => idOf(d.target))
      .join(
        (enter) =>
          enter
            .append('path')
            .attr('class', 'fill-none stroke-slate-300 stroke-[1.5]')
            .attr('d', (d) => {
              const p = enterFrom(d.target)
              return linkPath({ source: p, target: p })
            }),
        (update) => update,
        (exit) =>
          exit.call((e) =>
            e
              .transition()
              .duration(duration)
              .attr('d', (d) => {
                const p = exitTo(d.target)
                return linkPath({ source: p, target: p })
              })
              .remove(),
          ),
      )
      .transition()
      .duration(duration)
      .attr('d', linkPath)

    const nodeGroups = layer(plot, 'nodes')
      .selectAll<SVGGElement, TreeNode>('g.node')
      .data(nodes, idOf)
      .join(
        (enter) => {
          const g = enter
            .append('g')
            .attr('class', 'node group outline-none')
            .attr('opacity', 0)
            .attr('transform', (d) => {
              const p = enterFrom(d)
              return `translate(${p.y},${p.x})`
            })
          g.append('circle')
          g.append('text')
            .attr('dy', '0.32em')
            .attr('class', 'fill-slate-800 text-xs [paint-order:stroke] stroke-white stroke-[3px]')
          return g
        },
        (update) => update,
        (exit) =>
          exit.call((e) =>
            e
              .transition()
              .duration(duration)
              .attr('opacity', 0)
              .attr('transform', (d) => {
                const p = exitTo(d)
                return `translate(${p.y},${p.x})`
              })
              .remove(),
          ),
      )

    nodeGroups
      .classed('cursor-pointer', hasChildren)
      .attr('tabindex', (d) => (hasChildren(d) ? 0 : null))
      .attr('role', (d) => (hasChildren(d) ? 'button' : null))
      .attr('aria-expanded', (d) => (hasChildren(d) ? String(!isCollapsed(d)) : null))
      .attr('aria-label', (d) =>
        hasChildren(d) ? `${d.data.name}, ${d.data.children?.length} items` : d.data.name,
      )
      .on('click', (_, d) => {
        if (hasChildren(d)) toggle(idOf(d))
      })
      .on('keydown', (event: KeyboardEvent, d) => {
        if (!hasChildren(d) || (event.key !== 'Enter' && event.key !== ' ')) return
        event.preventDefault()
        toggle(idOf(d))
      })
      .transition()
      .duration(duration)
      .attr('opacity', 1)
      .attr('transform', (d) => `translate(${d.y},${d.x})`)

    nodeGroups
      .select('circle')
      .attr('r', (d) => (hasChildren(d) ? 6 : 4))
      .attr('class', (d) =>
        !hasChildren(d)
          ? 'fill-slate-400'
          : isCollapsed(d)
            ? 'fill-blue-600 stroke-blue-600 stroke-2 group-focus-visible:stroke-slate-900'
            : 'fill-white stroke-blue-600 stroke-2 group-focus-visible:stroke-slate-900',
      )

    nodeGroups
      .select('text')
      .attr('x', (d) => (d.depth === 0 ? -10 : hasChildren(d) ? 0 : 10))
      .attr('y', (d) => (d.depth > 0 && hasChildren(d) ? -14 : 0))
      .attr('text-anchor', (d) => (d.depth === 0 ? 'end' : hasChildren(d) ? 'middle' : 'start'))
      .text((d) => (isCollapsed(d) ? `${d.data.name} (${d.data.children?.length})` : d.data.name))

    positions.current = current

    return () => {
      svg.selectAll('*').interrupt()
    }
  }, [data, dims, collapsed])

  return (
    <div ref={containerRef} className="h-80">
      <svg
        ref={svgRef}
        role="group"
        aria-label="Company structure tree. Departments can be collapsed and expanded."
        className="h-full w-full overflow-visible"
      />
    </div>
  )
}
