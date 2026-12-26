import { Request, Response, NextFunction } from "express";
import { DashboardService } from "../services/dashboard.service";
import { AuthRequest } from "../config/types";

export class DashboardController {
    private readonly dashboardService: DashboardService;

    constructor(
        dashboardService: DashboardService
    ) {
        this.dashboardService = dashboardService;
    }

    async getDashboard(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try {
            const authReq = req as AuthRequest;
            const user = authReq.user;

            const dashboard =
                await this.dashboardService.getDashboard(
                    user.userId,
                    user.business_id,
                    user.role as any
                );

            res.status(200).json(dashboard);
        } catch (error) {
            next(error);
        }
    }
}