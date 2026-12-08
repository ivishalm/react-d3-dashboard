import ChartCard from './components/ChartCard'
import BarChart from './charts/BarChart'
import DonutChart from './charts/DonutChart'
import LineChart from './charts/LineChart'
import ScatterPlot from './charts/ScatterPlot'
import TidyTree from './charts/TidyTree'
import { campaigns, categorySales, companyStructure, monthlyRevenue, trafficSources } from './data'

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
          <h1 className="text-xl font-semibold sm:text-2xl">Sales Analytics Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">Reporting period: January – December 2025</p>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-6 sm:px-6 lg:grid-cols-2 lg:gap-6">
        <ChartCard
          title="Monthly revenue"
          description="Revenue per month, USD thousands"
          className="lg:col-span-2"
        >
          <LineChart data={monthlyRevenue} />
        </ChartCard>

        <ChartCard
          title="Sales by product category"
          description="Units sold per category"
          className="lg:col-span-2"
        >
          <BarChart data={categorySales} />
        </ChartCard>

        <ChartCard title="Website traffic sources" description="Share of visits by channel, %">
          <DonutChart data={trafficSources} />
        </ChartCard>

        <ChartCard title="Ad spend vs revenue" description="One point per campaign, USD thousands">
          <ScatterPlot data={campaigns} />
        </ChartCard>

        <ChartCard
          title="Company structure"
          description="Click a department to collapse or expand it"
          className="lg:col-span-2"
        >
          <TidyTree data={companyStructure} />
        </ChartCard>
      </main>
    </div>
  )
}
