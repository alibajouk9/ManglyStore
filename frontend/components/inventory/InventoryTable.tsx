"use client";

import {
    MoreHorizontal,
    Pencil,
    Trash2,
    PackageOpen,
} from "lucide-react";

import { Inventory } from "@/types/inventory";

import { Button } from "@/components/ui/button";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

interface InventoryTableProps {
    inventories: Inventory[];
    onEdit: (inventory: Inventory) => void;
    onDelete: (inventory: Inventory) => void;
    canManageInventories: boolean;
}

function getStockStatus(quantity: number) {
    if (quantity === 0) {
        return {
            label: "Out of Stock",
            className:
                "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
        };
    }

    if (quantity <= 10) {
        return {
            label: "Low Stock",
            className:
                "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
        };
    }

    return {
        label: "In Stock",
        className:
            "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
    };
}

export function InventoryTable({
    inventories,
    onEdit,
    onDelete,
    canManageInventories,
}: InventoryTableProps) {
    if (inventories.length === 0) {
        return (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border bg-card">
                <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                    <PackageOpen className="size-6 text-muted-foreground" />
                </div>

                <h3 className="mt-4 text-lg font-semibold">
                    No inventory found
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                    Your inventory records will appear here.
                </p>
            </div>
        );
    }

    return (
        <div className="rounded-lg border bg-card">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Status</TableHead>

                        {canManageInventories && (
                            <TableHead className="w-[70px]" />
                        )}
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {inventories.map((inventory) => {
                        const status =
                            getStockStatus(
                                inventory.quantity
                            );

                        return (
                            <TableRow
                                key={inventory.id}
                            >
                                {/* Product */}
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <div className="flex size-9 items-center justify-center rounded-md bg-primary/10">
                                            <PackageOpen className="size-4 text-primary" />
                                        </div>

                                        <div>
                                            <p className="font-medium">
                                                {
                                                    inventory
                                                        .product
                                                        .name
                                                }
                                            </p>
                                        </div>
                                    </div>
                                </TableCell>

                                {/* Quantity */}
                                <TableCell>
                                    <span className="font-medium">
                                        {
                                            inventory.quantity
                                        }
                                    </span>
                                </TableCell>

                                {/* Status */}
                                <TableCell>
                                    <span
                                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}
                                    >
                                        {status.label}
                                    </span>
                                </TableCell>

                                {/* Actions */}
                                {canManageInventories && (
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger
                                                render={
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8"
                                                    />
                                                }
                                            >
                                                <MoreHorizontal className="size-4" />

                                                <span className="sr-only">
                                                    Open menu
                                                </span>
                                            </DropdownMenuTrigger>

                                            <DropdownMenuContent
                                                align="end"
                                            >
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        onEdit(
                                                            inventory
                                                        )
                                                    }
                                                >
                                                    <Pencil className="mr-2 size-4" />
                                                    Edit
                                                </DropdownMenuItem>

                                                <DropdownMenuSeparator />

                                                <DropdownMenuItem
                                                    className="text-destructive focus:text-destructive"
                                                    onClick={() =>
                                                        onDelete(
                                                            inventory
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="mr-2 size-4" />
                                                    Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                )}
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}