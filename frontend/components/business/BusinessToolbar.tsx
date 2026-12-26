"use client";

import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";

interface BusinessToolbarProps {
    search: string;
    onSearchChange: (value: string) => void;
}

export function BusinessToolbar({
    search,
    onSearchChange,
}: BusinessToolbarProps) {
    return (
        <div className="flex items-center justify-between gap-4">
            <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                    value={search}
                    onChange={(event) =>
                        onSearchChange(event.target.value)
                    }
                    placeholder="Search businesses..."
                    className="pl-9"
                />
            </div>
        </div>
    );
}