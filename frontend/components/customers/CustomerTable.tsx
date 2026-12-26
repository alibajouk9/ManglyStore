"use client";

import { MoreHorizontal, Pencil, Trash2, User } from "lucide-react";

import { Customer } from "@/types/customer";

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

interface CustomerTableProps {
    customers: Customer[];
    onEdit: (customer: Customer) => void;
    onDelete: (customer: Customer) => void;
}

function getInitials(name: string) {
    return name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

export function CustomerTable({ customers, onEdit, onDelete }: CustomerTableProps) {
    if (customers.length === 0) {
        return (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border bg-background">
                <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                    <User className="size-5 text-muted-foreground" />
                </div>

                <h3 className="mt-4 text-sm font-semibold">
                    No customers found
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                    Try changing your search or add a new customer.
                </p>
            </div>
        );
    }

    return (
        <div className="rounded-lg border bg-background">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Customer</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Address</TableHead>
                        <TableHead className="text-center">Orders</TableHead>
                        <TableHead>Spent</TableHead>
                        <TableHead className="w-[60px]" />
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {customers.map((customer) => (
                        <TableRow key={customer.id}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar className="size-9">
                                        <AvatarFallback>
                                            {getInitials(customer.name)}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div>
                                        <p className="font-medium">
                                            {customer.name}
                                        </p>
                                    </div>
                                </div>
                            </TableCell>

                            <TableCell className="text-muted-foreground">
                                {customer.phone}
                            </TableCell>

                            <TableCell className="max-w-[250px] truncate text-muted-foreground">
                                {customer.address}
                            </TableCell>

                            <TableCell className="text-center font-medium">
                                {customer.orders}
                            </TableCell>

                            <TableCell className="font-medium">
                                ${Number(customer.spent ?? 0) % 1 === 0
                                    ? Number(customer.spent ?? 0)
                                    : Number(customer.spent).toFixed(2)}
                            </TableCell>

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
                                            Customer actions
                                        </span>
                                    </DropdownMenuTrigger>

                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem onClick={() => onEdit(customer)}>
                                            <Pencil className="mr-2 size-4" />
                                            Edit
                                        </DropdownMenuItem>

                                        <DropdownMenuItem onClick={() => onDelete(customer)} className="text-destructive focus:text-destructive">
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