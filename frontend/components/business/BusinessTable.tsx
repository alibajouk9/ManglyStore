"use client";

import {
    Building2,
    MoreHorizontal,
    Pencil,
    Trash2,
} from "lucide-react";

import { Business } from "@/types/business";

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

interface BusinessTableProps {
    businesses: Business[];
    onEdit: (business: Business) => void;
    onDelete: (business: Business) => void;
}

function getInitials(name: string) {
    return name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

function getStatusClassName(status: string) {
    switch (status.toLowerCase()) {
        case "active":
            return "bg-green-500/10 text-green-700 dark:text-green-400";

        case "blocked":
            return "bg-destructive/10 text-destructive";

        default:
            return "bg-muted text-muted-foreground";
    }
}

function formatDate(date: string) {
    return new Date(date).toLocaleDateString();
}

export function BusinessTable({
    businesses,
    onEdit,
    onDelete,
}: BusinessTableProps) {
    if (businesses.length === 0) {
        return (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border bg-background">
                <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                    <Building2 className="size-5 text-muted-foreground" />
                </div>

                <h3 className="mt-4 text-sm font-semibold">
                    No businesses found
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                    Try changing your search or add a new business.
                </p>
            </div>
        );
    }

    return (
        <div className="rounded-lg border bg-background">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Business</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="w-[60px]" />
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {businesses.map((business) => (
                        <TableRow key={business.id}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar className="size-9">
                                        <AvatarFallback>
                                            {getInitials(
                                                business.name
                                            )}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div>
                                        <p className="font-medium">
                                            {business.name}
                                        </p>

                                        <p className="text-xs text-muted-foreground">
                                            ID: {business.id}
                                        </p>
                                    </div>
                                </div>
                            </TableCell>

                            <TableCell className="text-muted-foreground">
                                {business.email}
                            </TableCell>

                            <TableCell className="text-muted-foreground">
                                {business.phone}
                            </TableCell>

                            <TableCell>
                                <span
                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClassName(
                                        business.status
                                    )}`}
                                >
                                    {business.status}
                                </span>
                            </TableCell>

                            <TableCell className="text-muted-foreground">
                                {formatDate(
                                    business.createdAt
                                )}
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
                                            Business actions
                                        </span>
                                    </DropdownMenuTrigger>

                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem
                                            onClick={() =>
                                                onEdit(business)
                                            }
                                        >
                                            <Pencil className="mr-2 size-4" />
                                            Edit
                                        </DropdownMenuItem>

                                        <DropdownMenuItem
                                            onClick={() =>
                                                onDelete(business)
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