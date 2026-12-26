export interface Category {
    id: string;
    name: string;
    businessId: string;
}

export interface CreateCategoryRequest {
    name: string;
}

export interface UpdateCategoryRequest {
    name: string;
}