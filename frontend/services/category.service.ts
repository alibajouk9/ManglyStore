import api from "@/lib/api";

import {
    Category,
    CreateCategoryRequest,
    UpdateCategoryRequest,
} from "@/types/category";

export async function getCategories(): Promise<Category[]> {
    const response = await api.get<Category[]>("/categories");

    return response.data;
}

export async function getCategory(
    id: string
): Promise<Category> {
    const response = await api.get<Category>(
        `/categories/${id}`
    );

    return response.data;
}

export async function createCategory(
    data: CreateCategoryRequest
): Promise<Category> {
    const response = await api.post<Category>(
        "/categories",
        data
    );

    return response.data;
}

export async function updateCategory(
    id: string,
    data: UpdateCategoryRequest
): Promise<void> {
    await api.put(`/categories/${id}`, data);
}

export async function deleteCategory(
    id: string
): Promise<void> {
    await api.delete(`/categories/${id}`);
}