import { LoginRequest, SignupRequest } from "@/types/auth";
import api from "../lib/api";


export async function login(data: LoginRequest) {
    const response = await api.post("/auth/login", data);
    return response.data;
}


export async function signup(data: SignupRequest) {
    const response = await api.post("/auth/signup", data);
    return response.data;
}

export async function logout(){
    await api.get("/auth/logout");
}

