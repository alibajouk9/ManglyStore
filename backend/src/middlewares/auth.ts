import { Request, Response, NextFunction } from "express";
import { AuthenticationService } from "../services/authentication.service";
import { AuthenticationException } from "../util/exceptions/AuthenticationException";
import { AuthRequest } from "../config/types";
import { BusinessManagementService } from "../services/business.service";
import { BusinessRepository } from "../repository/business.repository";
import { BUS_STATUS } from "../config/businessStatus";
import { ForbiddenException } from "../util/exceptions/ForbiddenException";


const authService = new AuthenticationService();
const businessService = new BusinessManagementService(new BusinessRepository());

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
    try {

        // get token from header or cookie
        let token = req.cookies.token;
        // console.log("Token from cookie:", req.cookies.token);
        // console.log("Token from header:", req.headers.authorization);
        const refreshToken = req.cookies.refreshToken;

        // If no token then throw auth error
        if (!token) {
            //check if refresh token exists
            // if yes, then generate a new token (access token), save into cookie, next
            if (!refreshToken) {
                throw new AuthenticationException("Authentication failed");
            }

            if (refreshToken) {
                const newToken = await authService.refreshToken(refreshToken);
                await authService.setAccessTokenIntoCookie(res, newToken);
                token = newToken; // update the token variable with the new token
            }
        }

        // verify token
        const payload = authService.verifyToken(token);

        // Get user's business
        const business = await businessService.readBusiness(
            payload.business_id
        );

        // Check business status
        if (business.getStatus() === BUS_STATUS.blocked) {
            await authService.clearTokens(res);
            throw new ForbiddenException(
                "Your business account has been blocked"
            );
        }

        //add the payload to the request
        (req as AuthRequest).user = payload;


        // call next
        next();

    } catch (err) {
        next(err);
    }

}