import { Router } from "express";
import { ReportController } from "../controllers/report.controller";
import { ReportManagementService } from "../services/report.service";
import { ReportRepository } from "../repository/report.repository";
import { hasPermission } from "../middlewares/authorize";
import { PERMISSION } from "../config/roles";

const reportRepo = new ReportRepository();
const reportService = new ReportManagementService(reportRepo);
const reportController = new ReportController(reportService);

const route = Router();

route.get('/summary', hasPermission(PERMISSION.READ_REPORT), reportController.readSummary.bind(reportController));

export default route;