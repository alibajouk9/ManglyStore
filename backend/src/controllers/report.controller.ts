import { Request, Response, NextFunction } from "express";
import { ReportManagementService } from "../services/report.service";
import { AuthRequest } from "../config/types";

export class ReportController {
    private readonly reportService: ReportManagementService;

    constructor(reportService: ReportManagementService) {
        this.reportService = reportService;
    }

    public async readSummary(req: Request, res: Response, next: NextFunction) {
        try {
            const range = (req.query.range as string) ?? "30d";

            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const summary = await this.reportService.readSummary(businessId, range);
            res.status(200).json(summary);
        } catch (error) {
            next(error);
        }
    }
}