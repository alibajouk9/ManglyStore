"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface CustomerToolbarProps {
    search: string;
    onSearchChange: (value: string) => void;
}

export function CustomerToolbar({
    search,
    onSearchChange,
}: CustomerToolbarProps) {
    return (
        <div className="flex items-center justify-between gap-4">
            <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Search customers..."
                    className="pl-9"
                />
            </div>
        </div>
    );
}