export interface MonthlyRevenue {
  date: Date
  revenue: number
}

export interface CategorySales {
  category: string
  sales: number
}

export interface TrafficSource {
  category: string
  value: number
}

export interface OrgNode {
  name: string
  children?: OrgNode[]
}

export interface Campaign {
  id: string
  adSpend: number
  revenue: number
  channel: string
}
