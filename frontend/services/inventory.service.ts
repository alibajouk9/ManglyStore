// import api from "@/lib/api";

// import {
//     Inventory,
//     CreateInventoryRequest,
//     UpdateInventoryRequest,
// } from "@/types/inventory";

// export async function getAllInventories(): Promise<Inventory[]> {
//     const response = await api.get<Inventory[]>("/inventories");

//     return response.data;
// }

// export async function getInventoryById(
//     id: string
// ): Promise<Inventory> {
//     const response = await api.get<Inventory>(
//         `/inventories/${id}`
//     );

//     return response.data;
// }

// export async function createInventory(
//     data: CreateInventoryRequest
// ): Promise<void> {
//     const response = await api.post<void>(
//         "/inventories",
//         data
//     );

//     return response.data;
// }

// export async function updateInventory(
//     id: string,
//     data: UpdateInventoryRequest
// ): Promise<void> {
//     await api.put(`/inventories/${id}`, data);
// }

// export async function deleteInventory(
//     id: string
// ): Promise<void> {
//     await api.delete(`/inventories/${id}`);
// }


import api from "@/lib/api";

import {
    Inventory,
    CreateInventoryRequest,
    UpdateInventoryRequest,
    PaginatedInventories,
    InventoryStats,
} from "@/types/inventory";

export async function getAllInventories(): Promise<Inventory[]> {
    const response = await api.get<Inventory[]>("/inventories");

    return response.data;
}

export async function getInventoriesPage(params: {
    page: number;
    limit: number;
    search?: string;
}): Promise<PaginatedInventories> {
    const response = await api.get<PaginatedInventories>("/inventories/paged", {
        params: {
            page: params.page,
            limit: params.limit,
            ...(params.search ? { search: params.search } : {}),
        },
    });

    return response.data;
}

export async function getInventoryStats(): Promise<InventoryStats> {
    const response = await api.get<InventoryStats>("/inventories/stats");

    return response.data;
}

export async function getInventoryById(
    id: string
): Promise<Inventory> {
    const response = await api.get<Inventory>(
        `/inventories/${id}`
    );

    return response.data;
}

export async function createInventory(
    data: CreateInventoryRequest
): Promise<Inventory> {
    const response = await api.post<Inventory>("/inventories", data);

    return response.data;
}

export async function updateInventory(
    id: string,
    data: UpdateInventoryRequest
): Promise<Inventory> {
    const response = await api.put<Inventory>(`/inventories/${id}`, data);

    return response.data;
}

export async function deleteInventory(
    id: string
): Promise<void> {
    await api.delete(`/inventories/${id}`);
}