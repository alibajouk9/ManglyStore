import { NextFunction, Request, Response } from "express";
import { AuthenticationService } from "../services/authentication.service";
import { UserManagementService } from "../services/user.service";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import { UserPayload } from "../config/types";
import { Business } from "../models/business.model";
import { BusinessManagementService } from "../services/business.service";
import { User } from "../models/user.model";
import { BUS_STATUS } from "../config/businessStatus";
import { AuthenticationException } from "../util/exceptions/AuthenticationException";
import { PasswordResetService } from "../services/passwordReset.service";
import { WebhookService } from "../services/webhook.service";



export class AuthenticationController {
    constructor(private authService: AuthenticationService, private userService: UserManagementService, private businessService: BusinessManagementService, private passwordResetService: PasswordResetService, private webhookService: WebhookService) { }

    async login(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                throw new BadRequestException("Email and password are required to login");
            }
            const user = await this.userService.validateUserByCredentials(email, password);
            const business = await this.businessService.readBusiness(user.getBusinessId());

            if (business.getStatus() == BUS_STATUS.blocked) {
                throw new AuthenticationException("Your business account has been blocked");
            }

            const userPayload: UserPayload = { userId: user.getId(), business_id: user.getBusinessId(), role: user.getRole() };
            await this.authService.persistAuthentication(res, userPayload); // hon ra7 ya3mal generate to access token and refresh token, also put them in secure cookies, and send them with response
            res.status(200).json({
                message: 'Login successful',
            });
        } catch (err) {
            next(err);
        }

    }


    async logout(req: Request, res: Response, next: NextFunction) {
        try {
            await this.authService.clearTokens(res);
            res.status(200).json({
                message: 'Logout successfully'
            })
        } catch (err) {
            next(err);
        }

    }


    async refresh(req: Request, res: Response, next: NextFunction) {
        try {
            const refreshToken = req.cookies.refreshToken;

            if (!refreshToken) {
                throw new BadRequestException("Refresh token is missing");
            }

            const newAccessToken = await this.authService.refreshToken(refreshToken);

            await this.authService.setAccessTokenIntoCookie(res, newAccessToken);

            res.status(200).json({
                message: "Token refreshed"
            });
        } catch (err) {
            next(err);
        }

    }

    async signup(req: Request, res: Response, next: NextFunction) {
        try {
            const { name, email, password, phone, address } = req.body; // After thinking, we see that 8alat n5ale l user ya3tena l role , la nzabeta lzm nsheel l role from user class, wn7ota bl identifiableUser class , ya3ne mtl fekret l id
            const business = new Business(name, email, phone, address);
            const identifiable_business = await this.businessService.createBusiness(business);
            const user = new User(name, email, password, identifiable_business.getId(), "admin");
            await this.userService.createUser(user);
            // fire and forget: don't await, so signup response isn't delayed
            void this.webhookService.notifySignup({
                name,
                email,
                businessId: identifiable_business.getId(),
            });
            res.status(200).json({
                message: "Signup successfully"
            });
        } catch (err) {
            next(err);
        }
    }

    async forgotPassword(req: Request, res: Response, next: NextFunction) {
        try {
            const { email } = req.body;
            if (!email || typeof email !== "string") {
                throw new BadRequestException("Email is required");
            }
            await this.passwordResetService.requestReset(email.trim().toLowerCase());
            res.status(200).json({
                message: "If the account exists, an email was sent."
            });
        } catch (err) {
            next(err);
        }
    }

    async resetPassword(req: Request, res: Response, next: NextFunction) {
        try {
            const { token, password } = req.body;
            if (!token || typeof token !== "string") {
                throw new BadRequestException("Reset token is required");
            }
            if (!password || typeof password !== "string" || password.length < 6) {
                throw new BadRequestException("Password must be at least 6 characters");
            }
            await this.passwordResetService.resetPassword(token, password);
            res.status(200).json({ message: "Password updated successfully" });
        } catch (err) {
            next(err);
        }
    }

}