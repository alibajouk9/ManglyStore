import api from "@/lib/api";

import { ReportRange, ReportSummary } from "@/types/report";

export async function getReportSummary(
    range: ReportRange
): Promise<ReportSummary> {
    const response = await api.get<ReportSummary>(
        "/reports/summary",
        { params: { range } }
    );

    return response.data;
}