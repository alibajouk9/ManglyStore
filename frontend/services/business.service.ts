import api from "@/lib/api";

import {
    Business,
    CreateBusinessRequest,
    UpdateBusinessRequest,
} from "@/types/business";

export async function getBusinesses(): Promise<Business[]> {
    const response = await api.get<Business[]>("/business");

    return response.data;
}

export async function getBusiness(id: string): Promise<Business> {
    const response = await api.get<Business>(`/business/${id}`);

    return response.data;
}

export async function createBusiness(
    data: CreateBusinessRequest
): Promise<Business> {
    const response = await api.post<Business>("/business", data);

    return response.data;
}

export async function updateBusiness(
    id: string,
    data: UpdateBusinessRequest
): Promise<Business> {
    const response = await api.put<Business>(
        `/business/${id}`,
        data
    );

    return response.data;
}

export async function deleteBusiness(
    id: string
): Promise<void> {
    await api.delete(`/business/${id}`);
}