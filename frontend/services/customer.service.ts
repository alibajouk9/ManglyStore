import api from '../lib/api';
import { Customer, CreateCustomerRequest, UpdateCustomerRequest, PaginatedCustomers, CustomerStats } from '../types/customer';


export async function getCustomers(): Promise<Customer[]> {
    const response = await api.get<Customer[]>("/customers");

    return response.data;
}

export async function getCustomer(id: string): Promise<Customer> {
    const response = await api.get<Customer>(`/customers/${id}`);

    return response.data;
}

export async function createCustomer(
    data: CreateCustomerRequest
): Promise<Customer> {
    const response = await api.post<Customer>("/customers", data);

    return response.data;
}

export async function updateCustomer(
    id: string,
    data: UpdateCustomerRequest
): Promise<void> {
    await api.put(`/customers/${id}`, data);
}

export async function deleteCustomer(id: string): Promise<void> {
    await api.delete(`/customers/${id}`);
}




export async function getCustomersPage(params: {
    page: number;
    limit: number;
    search?: string;
}): Promise<PaginatedCustomers> {
    const response = await api.get<PaginatedCustomers>("/customers/paged", {
        params: {
            page: params.page,
            limit: params.limit,
            ...(params.search ? { search: params.search } : {}),
        },
    });
    return response.data;
}

export async function getCustomerStats(): Promise<CustomerStats> {
    const response = await api.get<CustomerStats>("/customers/stats");
    return response.data;
}