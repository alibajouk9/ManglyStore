import api from "@/lib/api";

import {
    Product,
    CreateProductRequest,
    UpdateProductRequest,
    PaginatedProducts,
    ProductStats,
} from "@/types/product";

export async function getProducts(): Promise<Product[]> {
    const response = await api.get<Product[]>("/products");

    return response.data;
}

export async function getProduct(
    id: string
): Promise<Product> {
    const response = await api.get<Product>(
        `/products/${id}`
    );

    return response.data;
}

export async function createProduct(
    data: CreateProductRequest
): Promise<void> {
    const response = await api.post<void>(
        "/products",
        data
    );

    return response.data;
}

export async function updateProduct(
    id: string,
    data: UpdateProductRequest
): Promise<void> {
    await api.put(`/products/${id}`, data);
}

export async function deleteProduct(
    id: string
): Promise<void> {
    await api.delete(`/products/${id}`);
}


export async function getProductsPage(params: {
    page: number;
    limit: number;
    search?: string;
}): Promise<PaginatedProducts> {
    const response = await api.get<PaginatedProducts>("/products/paged", {
        params: {
            page: params.page,
            limit: params.limit,
            ...(params.search ? { search: params.search } : {}),
        },
    });
    return response.data;
}

export async function getProductStats(): Promise<ProductStats> {
    const response = await api.get<ProductStats>("/products/stats");
    return response.data;
}