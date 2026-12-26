import { Resend } from "resend";
import logger from "../util/logger";

const resend = new Resend(process.env.RESEND_API_KEY);

export class EmailService {
    async sendPasswordReset(to: string, link: string): Promise<void> {
        const { error } = await resend.emails.send({
            from: process.env.MAIL_FROM as string,
            to,
            subject: "Reset your password",
            text: `Use this link to reset your password (valid for 30 minutes):\n\n${link}\n\nIf you didn't request this, ignore this email.`,
            html: `
                <p>Use the button below to reset your password. The link is valid for 30 minutes.</p>
                <p><a href="${link}" style="display:inline-block;padding:10px 20px;background:#0f172a;color:#fff;border-radius:8px;text-decoration:none">Reset password</a></p>
                <p>If you didn't request this, you can ignore this email.</p>`,
        });

        if (error) {
            // Resend does not throw, it returns the error, so we throw it ourselves
            throw new Error(`Resend failed: ${error.message}`);
        }

        logger.info("Password reset email sent");
    }
}