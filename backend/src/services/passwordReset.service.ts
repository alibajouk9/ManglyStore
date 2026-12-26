import crypto from "crypto";
import { UserRepository } from "../repository/user.repository";
import { PasswordResetRepository } from "../repository/passwordReset.repository";
import { UserManagementService } from "./user.service";
import { EmailService } from "./email.service";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import logger from "../util/logger";

const EXPIRY_MINUTES = 30;
const hashToken = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

export class PasswordResetService {
    constructor(
        private userRepo: UserRepository,
        private resetRepo: PasswordResetRepository,
        private userService: UserManagementService,
        private emailService: EmailService
    ) { }

    async requestReset(email: string): Promise<void> {
        const user = await this.userRepo.findByEmail(email);
        if (!user) return; // do nothing, the controller answers the same way

        // invalidate any older links for this user
        await this.resetRepo.deleteByUser(user.getId());

        const token = crypto.randomBytes(32).toString("hex");
        const expiresAt = new Date(Date.now() + EXPIRY_MINUTES * 60 * 1000);
        await this.resetRepo.create(crypto.randomUUID(), user.getId(), hashToken(token), expiresAt);

        const link = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
        try {
            await this.emailService.sendPasswordReset(user.getEmail(), link);
        } catch (error) {
            // never tell the client, or they could learn which emails exist
            logger.error("Failed to send reset email", error as Error);
        }
    }

    async resetPassword(token: string, newPassword: string): Promise<void> {
        const userId = await this.resetRepo.consumeToken(hashToken(token));
        if (!userId) {
            throw new BadRequestException("Invalid or expired reset link");
        }

        await this.userService.changePassword(userId, newPassword);

        // remove any remaining tokens for this user
        await this.resetRepo.deleteByUser(userId);
    }
}