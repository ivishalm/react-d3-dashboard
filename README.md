# React + D3 Sales Dashboard

Five interactive, responsive charts built with React, strict TypeScript, Tailwind CSS and D3 v7:
monthly revenue (line), sales by category (bar), traffic sources (donut), company structure
(collapsible tree) and ad spend vs revenue (scatter).

## Prerequisites

- Node.js 18 or newer (developed on Node 22)
- npm 9 or newer

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:5173>.

## Scripts

| Command                           | What it does                                                |
| --------------------------------- | ----------------------------------------------------------- |
| `npm run dev`                     | Start the Vite dev server                                   |
| `npm run build`                   | Type-check (`tsc -b`) and build for production into `dist/` |
| `npm run preview`                 | Serve the production build locally                          |
| `npm run lint`                    | Lint with oxlint                                            |
| `npm run format` / `format:check` | Format with Prettier / check formatting only                |

## Project structure

```text
src/
  data/          the five JSON datasets + index.ts (typed exports, date parsing)
  types.ts       data types
  hooks/         useChartDimensions: container size via ResizeObserver
  components/    ChartCard (layout)
  charts/        one component per chart, plus shared Tooltip, Legend, colours, layer helper
  App.tsx        dashboard layout
```

## How the charts work

- **React owns the page; D3 owns each chart's SVG contents.** Each chart renders an empty `<svg>`
  with a ref, and a `useEffect` draws into it with D3. React never renders children inside that SVG.
- **Responsive:** `useChartDimensions` watches the chart container with a `ResizeObserver` and
  returns its size and the inner plot size (D3 margin convention). Charts redraw when the size changes.
- **No duplicate elements:** every element is created through a keyed data join (`.data(data, key).join(...)`),
  so redraws update existing nodes instead of appending new ones.
- **Cleanup:** the observer is disconnected and transitions are interrupted when a chart unmounts or
  redraws. `<StrictMode>` is kept on to catch missing cleanup in development.
- **Tooltips and legends** are React components styled with Tailwind. D3 event handlers update the
  tooltip state; this doesn't redraw the chart, because the drawing effect depends only on data and size.

## Interactions and accessibility

- Line: hover anywhere on the plot to see the nearest month (bisector); points are also keyboard-focusable.
- Bar: hover/focus highlight, value labels, staggered entrance animation (disabled with `prefers-reduced-motion`).
- Donut: legend with percentages; tooltip with category, value and share.
- Tree: click a department, or press Enter/Space on it, to collapse/expand; branches animate from their parent.
- Scatter: colour by channel with a legend; tooltip with ID, spend, revenue and channel.
- Every data mark is reachable with Tab and has an `aria-label`; each SVG has a `role` and label.
  Lighthouse accessibility score: 100.

## Assumptions and trade-offs

- Datasets are used exactly as supplied and imported at build time (no API).
- Dates are parsed in local time with `d3-time-format`, so January doesn't show as 31 December in
  timezones behind UTC.
- Donut percentages are calculated from the values rather than assuming they add up to 100.
- Bar and scatter axes start at zero. The line chart also starts at zero for an honest baseline.
- Labels on very thin donut slices are omitted; the legend shows every percentage.
- Tested in Chrome at widths from 375 px to 1280 px.
