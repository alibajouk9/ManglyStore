import { BUS_STATUS } from "@/types/businessStatus";

export interface Business {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    status: BUS_STATUS;
    createdAt: string;
    updatedAt: string;
}

export interface CreateBusinessRequest {
    name: string;
    email: string;
    phone: string;
    address: string;
}

export interface UpdateBusinessRequest {
    name: string;
    email: string;
    phone: string;
    address: string;
    status: BUS_STATUS;
}