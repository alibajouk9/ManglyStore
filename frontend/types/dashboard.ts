import { ORDER_STATUS } from "@/types/order";

export interface DashboardOrderStats {
    totalOrders: number;
    totalSales: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
}

export interface DashboardInventoryStats {
    inStock: number;
    lowStock: number;
    outOfStock: number;
}

export interface RecentOrder {
    id: string;
    customerId: string;
    createdBy: string;
    totalPrice: number;
    orderNumber: number;
    status: ORDER_STATUS;
    createdAt: string;
}

export interface AdminDashboard {
    role: "admin";

    stats: DashboardOrderStats & {
        totalCustomers: number;
        totalProducts: number;
        inventory: DashboardInventoryStats;
    };

    recentOrders: RecentOrder[];
}


export interface SalesDashboard {
    role: "sales";

    stats: DashboardOrderStats;

    recentOrders: RecentOrder[];
}

export type DashboardResponse =
    | AdminDashboard
    | SalesDashboard;