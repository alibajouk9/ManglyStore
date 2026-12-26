"use client";

import {
    MoreHorizontal,
    Package,
    Pencil,
    Trash2,
} from "lucide-react";

import { Product } from "@/types/product";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ProductTableProps {
    products: Product[];
    onEdit: (product: Product) => void;
    onDelete: (product: Product) => void;
    canManageProducts: boolean;
}

export function ProductTable({
    products,
    onEdit,
    onDelete,
    canManageProducts,
}: ProductTableProps) {
    if (products.length === 0) {
        return (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border bg-background">
                <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                    <Package className="size-5 text-muted-foreground" />
                </div>

                <h3 className="mt-4 text-sm font-semibold">
                    No products found
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                    Try changing your search or create a new product.
                </p>
            </div>
        );
    }

    return (
        <div className="rounded-lg border bg-background">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>
                            Product
                        </TableHead>

                        <TableHead>
                            Category
                        </TableHead>

                        <TableHead>
                            Price
                        </TableHead>

                        <TableHead>
                            Status
                        </TableHead>

                        {canManageProducts && (
                            <TableHead className="w-[60px]" />
                        )}
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {products.map((product) => (
                        <TableRow key={product.id}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                                        <Package className="size-4 text-primary" />
                                    </div>

                                    <div>
                                        <p className="font-medium">
                                            {product.name}
                                        </p>
                                    </div>
                                </div>
                            </TableCell>

                            <TableCell>
                                <span className="text-sm">
                                    {product.category.name}
                                </span>
                            </TableCell>

                            <TableCell>
                                <span className="font-medium">
                                    ${Number(product.price ?? 0) % 1 === 0
                                        ? Number(product.price ?? 0)
                                        : Number(product.price).toFixed(2)
                                    }
                                </span>
                            </TableCell>

                            <TableCell>
                                {product.isActive ? (
                                    <Badge variant="default">
                                        Active
                                    </Badge>
                                ) : (
                                    <Badge variant="secondary">
                                        Inactive
                                    </Badge>
                                )}
                            </TableCell>

                            {canManageProducts && (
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
                                                Product actions
                                            </span>
                                        </DropdownMenuTrigger>

                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    onEdit(product)
                                                }
                                            >
                                                <Pencil className="mr-2 size-4" />
                                                Edit
                                            </DropdownMenuItem>

                                            <DropdownMenuItem
                                                onClick={() =>
                                                    onDelete(product)
                                                }
                                                className="text-destructive focus:text-destructive"
                                            >
                                                <Trash2 className="mr-2 size-4" />
                                                Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            )}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}