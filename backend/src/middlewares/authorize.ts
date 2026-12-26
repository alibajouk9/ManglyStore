import { NextFunction, Request, Response } from "express";
import { PERMISSION, ROLE, rolePermissions } from "../config/roles";
import { AuthRequest } from "../config/types";
import { AuthenticationException } from "../util/exceptions/AuthenticationException";
import logger from "../util/logger";
import { InvalidRoleException } from "../util/exceptions/InvalidRoleException";
import { InsufficientPermissionsException } from "../util/exceptions/InsufficientPermissionsException";



export function hasPermission(permission: PERMISSION) {
    return (req: Request, res: Response, next: NextFunction) => {
        const authRequest = req as AuthRequest;
        if (!authRequest.user) {
            throw new AuthenticationException("User not authenticated");
        }
        const userRole = authRequest.user.role as ROLE;

        if (!rolePermissions[userRole]) {
            logger.error(`Invalid role: ${userRole}`);
            throw new InvalidRoleException(userRole);
        }

        if(!rolePermissions[userRole].includes(permission)) {
            logger.error(`User with role ${userRole} does not have permission ${permission}`);
            throw new InsufficientPermissionsException();    
        }

        next();
    }
}
