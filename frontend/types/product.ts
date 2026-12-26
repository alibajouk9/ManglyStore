export interface Product {
    id: string;
    name: string;
    price: number;
    category: {
        id: string;
        name: string;
    };
    isActive: boolean;
}

export interface CreateProductRequest {
    name: string;
    price: number;
    categoryId: string;
    isActive: boolean;
}

export interface UpdateProductRequest {
    name: string;
    price: number;
    categoryId: string;
    isActive: boolean;
}

export interface PaginatedProducts {
    data: Product[];
    total: number;
    page: number;
    limit: number;
}

export interface ProductStats {
    total: number;
    active: number;
    inactive: number;
}