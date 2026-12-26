"use client";

import { PackageOpen } from "lucide-react";

export function InventoryEmptyState() {
    return (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border bg-card">
            <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                <PackageOpen className="size-6 text-muted-foreground" />
            </div>

            <h3 className="mt-4 text-lg font-semibold">
                No inventory records
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
                Add inventory for your products to start
                tracking stock.
            </p>
        </div>
    );
}