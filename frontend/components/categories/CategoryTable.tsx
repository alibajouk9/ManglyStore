"use client";

import {
    Folder,
    MoreHorizontal,
    Pencil,
    Trash2,
} from "lucide-react";

import { Category } from "@/types/category";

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

interface CategoryTableProps {
    categories: Category[];
    onEdit: (category: Category) => void;
    onDelete: (category: Category) => void;
    canManageCategories: boolean;
}

export function CategoryTable({
    categories,
    onEdit,
    onDelete,
    canManageCategories,
}: CategoryTableProps) {
    if (categories.length === 0) {
        return (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border bg-background">
                <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                    <Folder className="size-5 text-muted-foreground" />
                </div>

                <h3 className="mt-4 text-sm font-semibold">
                    No categories found
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                    Try changing your search or create a new category.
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
                            Category Name
                        </TableHead>

                        {canManageCategories && (
                            <TableHead className="w-[60px]" />
                        )}
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {categories.map((category) => (
                        <TableRow key={category.id}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                                        <Folder className="size-4 text-primary" />
                                    </div>

                                    <div>
                                        <p className="font-medium">
                                            {category.name}
                                        </p>
                                    </div>
                                </div>
                            </TableCell>

                            {canManageCategories && (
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
                                                Category actions
                                            </span>
                                        </DropdownMenuTrigger>

                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    onEdit(category)
                                                }
                                            >
                                                <Pencil className="mr-2 size-4" />
                                                Edit
                                            </DropdownMenuItem>

                                            <DropdownMenuItem
                                                onClick={() =>
                                                    onDelete(category)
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