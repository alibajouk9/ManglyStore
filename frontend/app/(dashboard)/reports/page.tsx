"use client";

import { useEffect, useState } from "react";

import {
    DollarSign,
    Loader2,
    ShoppingCart,
    TrendingUp,
    Users,
} from "lucide-react";

import { ReportRange, ReportSummary } from "@/types/report";

import { getReportSummary } from "@/services/report.service";

import { ReportToolbar } from "@/components/reports/ReportToolbar";
import { ReportStatCard } from "@/components/reports/ReportStatCard";
import { RevenueChart } from "@/components/reports/RevenueChart";
import { OrderStatusChart } from "@/components/reports/OrderStatusChart";
import { TopProductsTable } from "@/components/reports/TopProductsTable";

import { Button } from "@/components/ui/button";

import { formatCurrency } from "@/lib/format";

export default function ReportsPage() {
    const [range, setRange] = useState<ReportRange>("30d");
    const [report, setReport] = useState<ReportSummary | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadReport() {
        try {
            setLoading(true);
            setError("");

            setReport(await getReportSummary(range));
        } catch {
            setError("Failed to load reports. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadReport();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [range]);

    if (loading && !report) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error || !report) {
        return (
            <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
                <p className="text-sm text-destructive">{error}</p>

                <Button onClick={loadReport}>Try Again</Button>
            </div>
        );
    }

    const { stats } = report;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Reports
                    </h1>

                    <p className="text-sm text-muted-foreground">
                        Track sales, orders and customer activity.
                    </p>
                </div>

                <ReportToolbar range={range} onRangeChange={setRange} />
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <ReportStatCard
                    label="Total Revenue"
                    value={formatCurrency(stats.totalRevenue)}
                    icon={DollarSign}
                />

                <ReportStatCard
                    label="Total Orders"
                    value={stats.totalOrders}
                    icon={ShoppingCart}
                />

                <ReportStatCard
                    label="Avg. Order Value"
                    value={formatCurrency(stats.averageOrderValue)}
                    icon={TrendingUp}
                />

                <ReportStatCard
                    label="New Customers"
                    value={stats.newCustomers}
                    icon={Users}
                />
            </div>

            {/* Charts */}
            <div className="grid gap-4 lg:grid-cols-3">
                <RevenueChart data={report.revenueByDay} />
                <OrderStatusChart data={report.ordersByStatus} />
            </div>

            {/* Top products */}
            <div className="space-y-3">
                <h2 className="font-semibold">Top Products</h2>

                <TopProductsTable products={report.topProducts} />
            </div>
        </div>
    );
}