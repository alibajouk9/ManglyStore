"use client";

import { useEffect, useState } from "react";
import {
    Users,
    ShoppingCart,
    Package,
    Boxes,
    Clock3,
    CheckCircle2,
    XCircle,
    AlertTriangle,
} from "lucide-react";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { getDashboard } from "@/services/dashboard.service";
import { DashboardResponse } from "@/types/dashboard";
import axios from "axios";

export default function DashboardPage() {
    const [dashboard, setDashboard] =
        useState<DashboardResponse | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadDashboard() {
            try {
                setLoading(true);
                setError(null);

                const data = await getDashboard();

                setDashboard(data);
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    setError("Failed to load dashboard data.");
                }
            } finally {
                setLoading(false);
            }
        }

        loadDashboard();
    }, []);

    if (loading) {
        return (
            <div className="space-y-8">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Dashboard
                    </h1>

                    <p className="text-muted-foreground">
                        Loading your dashboard...
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[1, 2, 3, 4].map((item) => (
                        <Card key={item}>
                            <CardContent className="p-6">
                                <div className="space-y-3">
                                    <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                                    <div className="h-8 w-16 animate-pulse rounded bg-muted" />
                                    <div className="h-3 w-32 animate-pulse rounded bg-muted" />
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        );
    }

    if (error || !dashboard) {
        return (
            <div className="space-y-8">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Dashboard
                    </h1>

                    <p className="text-destructive">
                        {error ?? "Unable to load dashboard."}
                    </p>
                </div>
            </div>
        );
    }

    const isAdmin = dashboard.role === "admin";

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Dashboard
                </h1>

                <p className="text-muted-foreground">
                    {isAdmin
                        ? "Here's an overview of your business."
                        : "Here's an overview of your orders."}
                </p>
            </div>

            {/* Main Stats */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {isAdmin ? (
                    <>
                        <StatCard
                            title="Total Customers"
                            value={dashboard.stats.totalCustomers}
                            description="Customers in your business"
                            icon={Users}
                        />

                        <StatCard
                            title="Total Orders"
                            value={dashboard.stats.totalOrders}
                            description="Orders created"
                            icon={ShoppingCart}
                        />

                        <StatCard
                            title="Total Products"
                            value={dashboard.stats.totalProducts}
                            description="Products available"
                            icon={Package}
                        />

                        <StatCard
                            title="Inventory Items"
                            value={
                                dashboard.stats.inventory.inStock +
                                dashboard.stats.inventory.lowStock +
                                dashboard.stats.inventory.outOfStock
                            }
                            description="Items currently tracked"
                            icon={Boxes}
                        />
                    </>
                ) : (
                    <>
                        <StatCard
                            title="My Orders"
                            value={dashboard.stats.totalOrders}
                            description="Orders you created"
                            icon={ShoppingCart}
                        />

                        <StatCard
                            title="My Sales"
                            value={`$${dashboard.stats.totalSales.toFixed(2)}`}
                            description="Total value of your orders"
                            icon={Package}
                        />

                        <StatCard
                            title="Pending Orders"
                            value={dashboard.stats.pendingOrders}
                            description="Orders waiting to be completed"
                            icon={Clock3}
                        />

                        <StatCard
                            title="Completed Orders"
                            value={dashboard.stats.completedOrders}
                            description="Successfully completed"
                            icon={CheckCircle2}
                        />
                    </>
                )}
            </div>

            {/* Admin inventory */}
            {isAdmin && (
                <div className="grid gap-4 sm:grid-cols-3">
                    <StatusCard
                        title="In Stock"
                        value={dashboard.stats.inventory.inStock}
                        description="Products with healthy stock"
                        icon={Boxes}
                    />

                    <StatusCard
                        title="Low Stock"
                        value={dashboard.stats.inventory.lowStock}
                        description="Products that need attention"
                        icon={AlertTriangle}
                    />

                    <StatusCard
                        title="Out of Stock"
                        value={dashboard.stats.inventory.outOfStock}
                        description="Products currently unavailable"
                        icon={XCircle}
                    />
                </div>
            )}

            {/* Orders */}
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Order Overview */}
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Order Overview</CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-5">
                        <OrderStatusRow
                            label="Pending"
                            value={dashboard.stats.pendingOrders}
                            icon={Clock3}
                        />

                        <OrderStatusRow
                            label="Completed"
                            value={dashboard.stats.completedOrders}
                            icon={CheckCircle2}
                        />

                        <OrderStatusRow
                            label="Cancelled"
                            value={dashboard.stats.cancelledOrders}
                            icon={XCircle}
                        />
                    </CardContent>
                </Card>

                {/* Recent Orders */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Recent Orders</CardTitle>
                    </CardHeader>

                    <CardContent>
                        {dashboard.recentOrders.length === 0 ? (
                            <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed">
                                <p className="text-sm text-muted-foreground">
                                    No recent orders
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {dashboard.recentOrders.map((order) => (
                                    <div
                                        key={order.id}
                                        className="flex items-center justify-between gap-4 rounded-lg border p-4"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-medium">
                                                Order #{order.orderNumber}
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <p className="font-medium">
                                                ${Number.isInteger(order.totalPrice)
                                                    ? order.totalPrice
                                                    : order.totalPrice.toFixed(2)}
                                            </p>

                                            <OrderStatus status={order.status} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );

    function StatCard({
        title,
        value,
        description,
        icon: Icon,
    }: {
        title: string;
        value: string | number;
        description: string;
        icon: React.ElementType;
    }) {
        return (
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                        {title}
                    </CardTitle>

                    <Icon className="size-4 text-muted-foreground" />
                </CardHeader>

                <CardContent>
                    <div className="text-2xl font-bold">
                        {value}
                    </div>

                    <p className="text-xs text-muted-foreground">
                        {description}
                    </p>
                </CardContent>
            </Card>
        );
    }

    function StatusCard({
        title,
        value,
        description,
        icon: Icon,
    }: {
        title: string;
        value: number;
        description: string;
        icon: React.ElementType;
    }) {
        return (
            <Card>
                <CardContent className="flex items-center gap-4 p-6">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                        <Icon className="size-5 text-muted-foreground" />
                    </div>

                    <div>
                        <p className="text-sm font-medium">
                            {title}
                        </p>

                        <p className="text-2xl font-bold">
                            {value}
                        </p>

                        <p className="text-xs text-muted-foreground">
                            {description}
                        </p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    function OrderStatusRow({
        label,
        value,
        icon: Icon,
    }: {
        label: string;
        value: number;
        icon: React.ElementType;
    }) {
        return (
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
                        <Icon className="size-4 text-muted-foreground" />
                    </div>

                    <span className="text-sm font-medium">
                        {label}
                    </span>
                </div>

                <span className="font-semibold">
                    {value}
                </span>
            </div>
        );
    }

    function OrderStatus({
        status,
    }: {
        status: string;
    }) {
        const styles = {
            pending: "bg-yellow-100 text-yellow-700",
            completed: "bg-green-100 text-green-700",
            cancelled: "bg-red-100 text-red-700",
        };

        return (
            <span
                className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${styles[status as keyof typeof styles] ??
                    "bg-muted text-muted-foreground"
                    }`}
            >
                {status}
            </span>
        );
    }
}