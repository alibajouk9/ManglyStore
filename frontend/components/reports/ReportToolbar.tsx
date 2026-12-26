"use client";

import { Button } from "@/components/ui/button";

import { ReportRange } from "@/types/report";

const RANGES: { value: ReportRange; label: string }[] = [
    { value: "7d", label: "7 days" },
    { value: "30d", label: "30 days" },
    { value: "90d", label: "90 days" },
];

interface ReportToolbarProps {
    range: ReportRange;
    onRangeChange: (range: ReportRange) => void;
}

export function ReportToolbar({
    range,
    onRangeChange,
}: ReportToolbarProps) {
    return (
        <div className="flex gap-2">
            {RANGES.map((item) => (
                <Button
                    key={item.value}
                    size="sm"
                    variant={range === item.value ? "default" : "outline"}
                    onClick={() => onRangeChange(item.value)}
                >
                    {item.label}
                </Button>
            ))}
        </div>
    );
}