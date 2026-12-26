"use client";

import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import { Card, CardContent } from "@/components/ui/card";

import { StatusCount } from "@/types/report";

interface OrderStatusChartProps {
    data: StatusCount[];
}

export function OrderStatusChart({ data }: OrderStatusChartProps) {
    return (
        <Card>
            <CardContent className="p-6">
                <h2 className="font-semibold">Orders by status</h2>

                <p className="mb-4 text-sm text-muted-foreground">
                    Current breakdown.
                </p>

                <div className="h-72 text-foreground">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <CartesianGrid
                                vertical={false}
                                stroke="currentColor"
                                strokeOpacity={0.1}
                            />

                            <XAxis
                                dataKey="status"
                                tickLine={false}
                                axisLine={false}
                                fontSize={12}
                                className="capitalize"
                            />

                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                fontSize={12}
                                width={32}
                                allowDecimals={false}
                            />

                            <Tooltip
                                contentStyle={{
                                    borderRadius: 12,
                                    border: "1px solid var(--border)",
                                    background: "var(--background)",
                                }}
                            />

                            <Bar
                                dataKey="count"
                                fill="currentColor"
                                radius={[6, 6, 0, 0]}
                                maxBarSize={40}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}