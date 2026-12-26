"use client";

import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import { Card, CardContent } from "@/components/ui/card";

import { formatCurrency } from "@/lib/format";
import { RevenuePoint } from "@/types/report";

interface RevenueChartProps {
    data: RevenuePoint[];
}

function formatDate(value: string) {
    return new Date(value).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
    });
}

export function RevenueChart({ data }: RevenueChartProps) {
    return (
        <Card className="lg:col-span-2">
            <CardContent className="p-6">
                <h2 className="font-semibold">Revenue</h2>

                <p className="mb-4 text-sm text-muted-foreground">
                    Revenue over the selected period.
                </p>

                <div className="h-72 text-foreground">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                            <CartesianGrid
                                vertical={false}
                                stroke="currentColor"
                                strokeOpacity={0.1}
                            />

                            <XAxis
                                dataKey="date"
                                tickFormatter={formatDate}
                                tickLine={false}
                                axisLine={false}
                                fontSize={12}
                            />

                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                fontSize={12}
                                width={56}
                                tickFormatter={(v) => formatCurrency(Number(v))}
                            />

                            <Tooltip
                                labelFormatter={(v) => formatDate(String(v))}
                                formatter={(v) => formatCurrency(Number(v))}
                                contentStyle={{
                                    borderRadius: 12,
                                    border: "1px solid var(--border)",
                                    background: "var(--background)",
                                }}
                            />

                            <Area
                                type="monotone"
                                dataKey="revenue"
                                stroke="currentColor"
                                strokeWidth={2}
                                fill="currentColor"
                                fillOpacity={0.1}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}