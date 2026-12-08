import type { BaseType, Selection } from 'd3-selection'

export function layer<P extends BaseType, D, PP extends BaseType, PD>(
  parent: Selection<P, D, PP, PD>,
  className: string,
) {
  return parent
    .selectAll<SVGGElement, null>(`g.${className}`)
    .data([null])
    .join('g')
    .classed(className, true)
}
