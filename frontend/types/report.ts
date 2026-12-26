export type ReportRange = "7d" | "30d" | "90d";

export interface ReportStats {
    totalRevenue: number;
    totalOrders: number;
    averageOrderValue: number;
    newCustomers: number;
}

export interface RevenuePoint {
    date: string;
    revenue: number;
}

export interface StatusCount {
    status: string;
    count: number;
}

export interface TopProduct {
    productId: string;
    name: string;
    unitsSold: number;
    revenue: number;
}

export interface ReportSummary {
    stats: ReportStats;
    revenueByDay: RevenuePoint[];
    ordersByStatus: StatusCount[];
    topProducts: TopProduct[];
}