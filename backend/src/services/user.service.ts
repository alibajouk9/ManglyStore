import { IdentifiableUser, User } from "../models/user.model";
import { UserRepository } from "../repository/user.repository";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import { NotFoundException } from "../util/exceptions/NotFoundException";
import { v4 as uuid } from "uuid";
import bcrypt from "bcrypt";
import { UserResponse, UserResponseMapper } from "../mappers/user.mapper";

const SALT_ROUNDS = 12;

export class UserManagementService {
    private readonly userRepo: UserRepository;
    constructor(userRepo: UserRepository) {
        this.userRepo = userRepo;
    }

    public async createUser(user: User): Promise<UserResponse> {
        await this.validateUser(user);
        const existing = await this.userRepo.findByEmail(user.getEmail());
        if (existing) {
            throw new BadRequestException("Email already in use");
        }
        const hashedPassword = await bcrypt.hash(
            user.getPassword(),
            SALT_ROUNDS
        );
        user.setPassword(hashedPassword);
        const id = uuid();
        const identifiable_user = new IdentifiableUser(id, user.getName(), user.getEmail(), user.getPassword(), user.getBusinessId(), user.getRole());
        const res = await this.userRepo.create(identifiable_user);
        return new UserResponseMapper().map(res);
    }

    public async getUserById(id: string, businessId: string): Promise<UserResponse> {
        if (!id) {
            throw new BadRequestException("User ID is required");
        }
        const identifiable_user = await this.userRepo.read(id, businessId);
        if (!identifiable_user) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }
        return new UserResponseMapper().map(identifiable_user);;
    }

    public async getAllUsers(businessId: string): Promise<UserResponse[]> {
        const users = await this.userRepo.readAll(businessId);
        return Promise.all(users.map(async (user) => {
            return new UserResponseMapper().map(user);
        }));
    }

    public async updateUserById(user: IdentifiableUser): Promise<void> {
        await this.validateIdentifiableUser(user, true);
        const existing = await this.userRepo.read(user.getId(), user.getBusinessId());
        if (!existing) {
            throw new NotFoundException(`User with ID ${user.getId()} not found`);
        }
        const emailOwner = await this.userRepo.findByEmail(user.getEmail());
        if (emailOwner && emailOwner.getId() !== user.getId()) {
            throw new BadRequestException("Email already in use");
        }
        const hashedPassword = await bcrypt.hash(
            user.getPassword(),
            SALT_ROUNDS
        );

        user.setPassword(hashedPassword);

        return await this.userRepo.update(user);
    }

    public async deleteUserById(id: string, businessId: string): Promise<void> {
        if (!id) {
            throw new BadRequestException("User ID is required");
        }
        await this.userRepo.delete(id, businessId);
    }

    public async validateUserByCredentials(email: string, password: string): Promise<IdentifiableUser> {
        const user = await this.userRepo.findByEmail(email);
        if (!user) {
            throw new BadRequestException("Invalid email or password");
        }
        const valid = await bcrypt.compare(password, user.getPassword());
        if (!valid) {
            throw new BadRequestException("Invalid email or password");
        }
        return user;
    }

    public async changePassword(userId: string, newPassword: string): Promise<void> {
        const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
        await this.userRepo.updatePassword(userId, hashedPassword);
    }

    
    private validateIdentifiableUser(user: IdentifiableUser, requireId: boolean): void {
        if (!user) {
            throw new BadRequestException("User data is required");
        }
        if (requireId && !user.getId()) {
            throw new BadRequestException("User ID is required");
        }
        if (!user.getName() || !user.getEmail() || !user.getPassword()) {
            throw new BadRequestException("Name, email, and password are required");
        }
        if (!/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(user.getEmail())) {
            throw new BadRequestException("Email format is invalid");
        }
    }


    private validateUser(user: User): void {
        if (!user) {
            throw new BadRequestException("User data is required");
        }
        if (!user.getName() || !user.getEmail() || !user.getPassword()) {
            throw new BadRequestException("Name, email, and password are required");
        }
        if (!/^["\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(user.getEmail())) {
            throw new BadRequestException("Email format is invalid");
        }
    }
}