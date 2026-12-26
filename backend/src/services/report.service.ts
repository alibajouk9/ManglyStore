import { ReportRepository } from "../repository/report.repository";
import { ReportSummary } from "../mappers/report.mapper";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import { ORDER_STATUS } from "../config/orderStatus";

const RANGE_DAYS: Record<string, number> = {
    "7d": 7,
    "30d": 30,
    "90d": 90
};

const TOP_PRODUCTS_LIMIT = 5;

export class ReportManagementService {
    private readonly reportRepo: ReportRepository;

    constructor(reportRepo: ReportRepository) {
        this.reportRepo = reportRepo;
    }

    public async readSummary(businessId: string, range: string): Promise<ReportSummary> {
        const days = RANGE_DAYS[range];
        if (!days) {
            throw new BadRequestException("Range must be one of 7d, 30d, 90d");
        }

        const [totals, newCustomers, revenueByDay, statusRows, topProducts] = await Promise.all([
            this.reportRepo.getOrderTotals(businessId, days),
            this.reportRepo.getNewCustomersCount(businessId, days),
            this.reportRepo.getRevenueByDay(businessId, days),
            this.reportRepo.getOrdersByStatus(businessId, days),
            this.reportRepo.getTopProducts(businessId, days, TOP_PRODUCTS_LIMIT),
        ]);

        const averageOrderValue = totals.revenueOrders > 0
            ? Math.round((totals.totalRevenue / totals.revenueOrders) * 100) / 100
            : 0;

        // Always return every status, even with 0 orders, so the chart keeps its bars
        const counts = new Map(statusRows.map((row) => [row.status, row.count]));
        const ordersByStatus = Object.values(ORDER_STATUS).map((status) => ({
            status,
            count: counts.get(status) ?? 0,
        }));

        return {
            stats: {
                totalRevenue: totals.totalRevenue,
                totalOrders: totals.totalOrders,
                averageOrderValue,
                newCustomers,
            },
            revenueByDay,
            ordersByStatus,
            topProducts,
        };
    }
}