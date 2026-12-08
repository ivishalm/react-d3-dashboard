import { timeParse } from 'd3-time-format'
import type { Campaign, CategorySales, MonthlyRevenue, OrgNode, TrafficSource } from '../types'
import monthlyRevenueJson from './monthly-revenue.json'
import categorySalesJson from './category-sales.json'
import trafficSourcesJson from './traffic-sources.json'
import companyStructureJson from './company-structure.json'
import campaignsJson from './campaigns.json'

const parseDay = timeParse('%Y-%m-%d')

export const monthlyRevenue: MonthlyRevenue[] = monthlyRevenueJson.map((d) => {
  const date = parseDay(d.date)
  if (!date) throw new Error(`Invalid date in monthly-revenue.json: ${d.date}`)
  return { date, revenue: d.revenue }
})

export const categorySales: CategorySales[] = categorySalesJson
export const trafficSources: TrafficSource[] = trafficSourcesJson
export const companyStructure: OrgNode = companyStructureJson
export const campaigns: Campaign[] = campaignsJson
