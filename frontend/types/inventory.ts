export interface Inventory {
    id: string;
    product: {
        id: string;
        name: string;
    };
    quantity: number;
    businessId: string;
}

export interface CreateInventoryRequest {
    productId: string;
    quantity: number;
}

export interface UpdateInventoryRequest {
    productId: string;
    quantity: number;
}

export interface PaginatedInventories {
    data: Inventory[];
    total: number;
    page: number;
    limit: number;
}

export interface InventoryStats {
    inStock: number;
    lowStock: number;
    outOfStock: number;
}