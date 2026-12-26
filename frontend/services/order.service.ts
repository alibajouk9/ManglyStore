import api from "@/lib/api";

import {
    Order,
    CreateOrderRequest,
    UpdateOrderRequest,
    PaginatedOrders,
    OrderStats,
} from "@/types/order";

// export async function getOrders(): Promise<Order[]> {
//     const response = await api.get<Order[]>("/orders");

//     return response.data;
// }

export async function getOrder(id: string): Promise<Order> {
    const response = await api.get<Order>(`/orders/${id}`);

    return response.data;
}

export async function createOrder(
    data: CreateOrderRequest
): Promise<Order> {
    const response = await api.post<Order>(
        "/orders",
        data
    );

    return response.data;
}

// export async function updateOrder(
//     id: string,
//     data: UpdateOrderRequest
// ): Promise<void> {
//     await api.put(`/orders/${id}`, data);
// }

export async function deleteOrder(
    id: string
): Promise<void> {
    await api.delete(`/orders/${id}`);
}







export async function getOrders(params: { page: number; limit: number; search?: string }): Promise<PaginatedOrders> {
    const response = await api.get<PaginatedOrders>("/orders", { params });
    return response.data;
}

export async function updateOrder(id: string, data: UpdateOrderRequest): Promise<Order> {
    const response = await api.put<Order>(`/orders/${id}`, data);
    return response.data;
}

export async function getOrderStats(): Promise<OrderStats> {
    const response = await api.get<OrderStats>("/orders/stats");

    return response.data;
}