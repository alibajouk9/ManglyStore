import { Router } from "express";
import { AuthenticationService } from "../services/authentication.service";
import { AuthenticationController } from "../controllers/auth.controller";
import { UserManagementService } from "../services/user.service";
import { UserRepository } from "../repository/user.repository";
import { BusinessManagementService } from "../services/business.service";
import { BusinessRepository } from "../repository/business.repository";
import { authMiddleware } from "../middlewares/auth";
import { rateLimit } from "express-rate-limit";
import { PasswordResetService } from "../services/passwordReset.service";
import { PasswordResetRepository } from "../repository/passwordReset.repository";
import { EmailService } from "../services/email.service";
import { WebhookService } from "../services/webhook.service";

const userRepo = new UserRepository();
const userService = new UserManagementService(userRepo);
const authService = new AuthenticationService();
const businessRepo = new BusinessRepository();
const businessService = new BusinessManagementService(businessRepo);
const passwordResetService = new PasswordResetService(
    userRepo,
    new PasswordResetRepository(),
    userService,
    new EmailService()
);
const authController = new AuthenticationController(authService,userService, businessService, passwordResetService, new WebhookService());

const resetLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many attempts, try again later." },
});

const route = Router();

route.post('/login', authController.login.bind(authController));
route.get('/logout', authController.logout.bind(authController));
route.post('/refresh', authController.refresh.bind(authController));
route.post('/signup', authController.signup.bind(authController));

route.post('/forgot-password', resetLimiter, authController.forgotPassword.bind(authController));
route.post('/reset-password', resetLimiter, authController.resetPassword.bind(authController));


export default route;