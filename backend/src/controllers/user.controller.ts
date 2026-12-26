import { AuthRequest } from "../config/types";
import { IdentifiableUser, User } from "../models/user.model";
import { UserManagementService } from "../services/user.service";
import { Request, Response, NextFunction } from "express";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import { ROLE } from "../config/roles";
import { ForbiddenException } from "../util/exceptions/ForbiddenException";





export class UserController {
    private readonly userService: UserManagementService;
    constructor(userService: UserManagementService) {
        this.userService = userService;
    }

    public async createUser(req: Request, res: Response, next: NextFunction) {
        try {
            const { name, email, password, role } = req.body;
            if (!name || !email || !password || !role) {
                throw new BadRequestException("Name, email, password and role are required");
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const creatorRole = authReq.user.role;

            /*
             * Admin can only create Sales Representatives.
             */
            if (
                creatorRole === ROLE.admin &&
                (role !== ROLE.sales && role !== ROLE.admin)
            ) {
                throw new ForbiddenException(
                    "Admin can only create Sales Representatives and Another Admin"
                );
            }

            /*
             * Business Manager cannot be created through
             * the normal Admin user-management endpoint.
             */
            if (role === ROLE.businessManager) {
                throw new ForbiddenException(
                    "Business Manager cannot be created by this endpoint"
                );
            }
            const user = new User(name, email, password, businessId, role);
            const userResponse = await this.userService.createUser(user);
            res.status(201).json(userResponse);
        } catch (err) {
            next(err);
        }

    }

    public async getUserById(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.params.id as string;
            if (!userId) {
                throw new BadRequestException("User ID is required");
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const userResponse = await this.userService.getUserById(userId, businessId);
            res.status(200).json(userResponse);
        } catch (err) {
            next(err);
        }

    }

    public async getAllUsers(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const userResponse = await this.userService.getAllUsers(businessId);
            res.status(200).json(userResponse);
        } catch (err) {
            next(err);
        }

    }

    public async updateUserById(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.params.id as string;
            const { name, email, password, role } = req.body;
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            if (!userId) {
                throw new BadRequestException("User ID is required");
            }
            if (!name || !email || !password || !role) {
                throw new BadRequestException("Name, email, password and role are required");
            }
            const creatorRole = authReq.user.role;

            /*
             * Admin cannot promote someone to Business Manager.
             */
            if (
                creatorRole === ROLE.admin &&
                (role !== ROLE.sales && role !== ROLE.admin)
            ) {
                throw new ForbiddenException(
                    "Admin can only manage Sales Representatives And Another Admin"
                );
            }

            if (role === ROLE.businessManager) {
                throw new ForbiddenException(
                    "Business Manager cannot be assigned through this endpoint"
                );
            }
            const identifiable_user = new IdentifiableUser(userId, name, email, password, businessId, role);
            await this.userService.updateUserById(identifiable_user);
            res.status(200).send();
        } catch (err) {
            next(err);
        }

    }

    public async deleteUserById(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.params.id as string;
            if (!userId) {
                throw new BadRequestException("User ID is required");
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            await this.userService.deleteUserById(userId, businessId);
            res.status(204).send();
        } catch (err) {
            next(err);
        }

    }

    public async me(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            
            res.status(200).json({
                // user: authReq.user,
             userId : authReq.user.userId,
             businessId : authReq.user.business_id,
             role : authReq.user.role,
            });
        } catch (err) {
            next(err);
        }
    }

}
