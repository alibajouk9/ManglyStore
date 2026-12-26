import api from "@/lib/api";

import {
    User,
    CreateUserRequest,
    UpdateUserRequest,
    CurrentUser,
} from "@/types/user";

export async function getUsers(): Promise<User[]> {
    const response = await api.get<User[]>("/users");

    return response.data;
}

export async function getUser(id: string): Promise<User> {
    const response = await api.get<User>(`/users/${id}`);

    return response.data;
}

export async function createUser(
    data: CreateUserRequest
): Promise<User> {
    const response = await api.post<User>("/users", data);

    return response.data;
}

export async function updateUser(
    id: string,
    data: UpdateUserRequest
): Promise<void> {
    await api.put(`/users/${id}`, data);
}

export async function deleteUser(
    id: string
): Promise<void> {
    await api.delete(`/users/${id}`);
}

export async function getCurrentUser(): Promise<CurrentUser> {
    const response = await api.get<CurrentUser>("/users/me");

    return response.data;
}