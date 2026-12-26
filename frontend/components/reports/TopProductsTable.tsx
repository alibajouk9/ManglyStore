"use client";

import { Package } from "lucide-react";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { formatCurrency } from "@/lib/format";
import { TopProduct } from "@/types/report";

interface TopProductsTableProps {
    products: TopProduct[];
}

export function TopProductsTable({ products }: TopProductsTableProps) {
    if (products.length === 0) {
        return (
            <div className="flex min-h-[200px] flex-col items-center justify-center rounded-lg border bg-background">
                <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                    <Package className="size-5 text-muted-foreground" />
                </div>

                <h3 className="mt-4 text-sm font-semibold">
                    No sales yet
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                    Top products will appear once orders come in.
                </p>
            </div>
        );
    }

    return (
        <div className="rounded-lg border bg-background">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Units Sold</TableHead>
                        <TableHead className="text-right">Revenue</TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {products.map((product) => (
                        <TableRow key={product.productId}>
                            <TableCell className="font-medium">
                                {product.name}
                            </TableCell>

                            <TableCell className="tabular-nums">
                                {product.unitsSold}
                            </TableCell>

                            <TableCell className="text-right font-medium tabular-nums">
                                {formatCurrency(product.revenue)}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}