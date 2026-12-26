import { ROLE } from "./roles";

export interface User {
    id: string;
    name: string;
    email: string;
    business_id: string;
    role: string;
}

export interface CreateUserRequest {
    name: string;
    email: string;
    password: string;
    role: string;
}

export interface UpdateUserRequest {
    name: string;
    email: string;
    password: string;
    role: string;
}


export interface CurrentUser {
    userId: string;
    businessId: string;
    role: ROLE;
}