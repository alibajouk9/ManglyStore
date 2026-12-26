import { IdentifiableUser } from "../models/user.model";
import { IMapper } from "./IMapper";


export interface UserRow {
    id: string;
    name: string;
    email: string;
    password: string;
    business_id: string;
    role: string;
}

export class UserMapper implements IMapper<UserRow, IdentifiableUser> {
    map(data: UserRow): IdentifiableUser {
        return new IdentifiableUser(
            data.id,
            data.name,
            data.email,
            data.password,
            data.business_id,
            data.role
        );
    }
}


export interface UserResponse {
    id: string;
    name: string;
    email: string;
    business_id: string;
    role: string;
}


export class UserResponseMapper implements IMapper<IdentifiableUser, UserResponse> {
    map(data: IdentifiableUser): UserResponse {
        return {
            id: data.getId(),
            name: data.getName(),
            email: data.getEmail(),
            business_id: data.getBusinessId(),
            role: data.getRole()
        };
    }
}