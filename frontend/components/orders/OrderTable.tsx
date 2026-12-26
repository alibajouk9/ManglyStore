"use client";

import {
    MoreHorizontal,
    Pencil,
    ShoppingCart,
    Trash2,
} from "lucide-react";

import { Order } from "@/types/order";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import { Button } from "@/components/ui/button";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface OrderTableProps {
    orders: Order[];
    onEdit: (order: Order) => void;
    onDelete: (order: Order) => void;
}

function getInitials(name: string) {
    return name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

function getStatusClass(status: string) {
    switch (status.toLowerCase()) {
        case "pending":
            return "bg-yellow-100 text-yellow-700";

        case "completed":
            return "bg-green-100 text-green-700";

        case "cancelled":
            return "bg-red-100 text-red-700";

        default:
            return "bg-muted text-muted-foreground";
    }
}

export function OrderTable({
    orders,
    onEdit,
    onDelete,
}: OrderTableProps) {
    if (orders.length === 0) {
        return (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border bg-background">
                <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                    <ShoppingCart className="size-5 text-muted-foreground" />
                </div>

                <h3 className="mt-4 text-sm font-semibold">
                    No orders found
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                    Try changing your search or create a new order.
                </p>
            </div>
        );
    }

    return (
        <div className="rounded-lg border bg-background">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Order</TableHead>

                        <TableHead>Customer</TableHead>

                        <TableHead>Items</TableHead>

                        <TableHead>Total</TableHead>

                        <TableHead>Status</TableHead>

                        <TableHead>Created By</TableHead>

                        <TableHead className="w-[60px]" />
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {orders.map((order, index) => (
                        <TableRow key={order.id}>
                            {/* Order */}
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar className="size-9">
                                        <AvatarFallback>
                                            #
                                        </AvatarFallback>
                                    </Avatar>

                                    <div>
                                        <p className="font-medium">
                                            Order #{order.orderNumber}
                                        </p>
                                    </div>
                                </div>
                            </TableCell>

                            {/* Customer */}
                            <TableCell>
                                <div>
                                    <p className="font-medium">
                                        {order.customer.name}
                                    </p>
                                </div>
                            </TableCell>

                            {/* Items */}
                            <TableCell>
                                <div className="space-y-1">
                                    {order.items.map((item) => (
                                        <div
                                            key={item.productId}
                                            className="text-sm"
                                        >
                                            <span className="font-medium">
                                                {item.productName}
                                            </span>

                                            <span className="ml-2 text-muted-foreground">
                                                × {item.quantity}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </TableCell>

                            {/* Total */}
                            <TableCell className="font-medium">
                                ${Number.isInteger(order.totalPrice)
                                    ? order.totalPrice
                                    : order.totalPrice.toFixed(2)}
                            </TableCell>

                            {/* Status */}
                            <TableCell>
                                <span
                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getStatusClass(
                                        order.status
                                    )}`}
                                >
                                    {order.status}
                                </span>
                            </TableCell>

                            {/* Created By */}
                            <TableCell className="text-muted-foreground">
                                {order.createdBy.name}
                            </TableCell>

                            {/* Actions */}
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
                                            Order actions
                                        </span>
                                    </DropdownMenuTrigger>

                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem
                                            onClick={() =>
                                                onEdit(order)
                                            }
                                        >
                                            <Pencil className="mr-2 size-4" />
                                            Edit
                                        </DropdownMenuItem>

                                        <DropdownMenuItem
                                            onClick={() =>
                                                onDelete(order)
                                            }
                                            className="text-destructive focus:text-destructive"
                                        >
                                            <Trash2 className="mr-2 size-4" />
                                            Delete
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}