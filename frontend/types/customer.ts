export interface Customer {
    id: string;
    name: string;
    phone: string;
    address: string;
    businessId: string;
    orders: number;
    spent: number;
}

export interface CreateCustomerRequest {
    name: string;
    phone: string;
    address: string;
}

export interface UpdateCustomerRequest {
    name: string;
    phone: string;
    address: string;
}

export interface ApiResponse<T> {
    data?: T;
    message?: string;
    error?: string;
}

export interface PaginationParams {
    page: number;
    limit: number;
    search?: string;
    status?: string;
}

export type CustomerStatus = 'active' | 'inactive';

export interface PaginatedCustomers {
    data: Customer[];
    total: number;
    page: number;
    limit: number;
}

export interface CustomerStats {
    totalCustomers: number;
    totalOrders: number;
    totalSpent: number;
}