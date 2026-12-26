export interface OrderItem {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
}

export interface OrderCustomer {
    id: string;
    name: string;
}

export interface OrderCreatedBy {
    id: string;
    name: string;
}

export interface Order {
    id: string;
    orderNumber: number;
    businessId: string;
    customer: OrderCustomer;
    createdBy: OrderCreatedBy;
    items: OrderItem[];
    totalPrice: number;
    status: string;
}

export interface CreateOrderItemRequest {
    productId: string;
    quantity: number;
}

export interface CreateOrderRequest {
    customerId: string;
    items: CreateOrderItemRequest[];
}

export interface UpdateOrderRequest {
    customerId: string;
    items: CreateOrderItemRequest[];
    status: string;
}

export enum ORDER_STATUS {
     pending = "pending", 
     completed = "completed", 
     cancelled = "cancelled", 
}






export interface PaginatedOrders {
    data: Order[];
    total: number;
    page: number;
    limit: number;
}

export interface OrderStats {
    totalOrders: number;
    totalSales: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
}