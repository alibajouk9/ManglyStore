import { ORDER_STATUS } from "../config/orderStatus";

export interface OrderDashboardStats {
    totalOrders: number;
    totalSales: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
}

export interface InventoryDashboardStats {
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