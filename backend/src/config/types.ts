import { Request } from "express"
import { ROLE } from "./roles";

export interface UserPayload{
    userId: string;
    business_id: string;
    role: string;
}

export interface AuthRequest extends Request {
    user: UserPayload;
}

