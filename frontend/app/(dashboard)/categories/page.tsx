"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Folder,
    Loader2,
    Plus,
    Search,
} from "lucide-react";

import { Category } from "@/types/category";

import {
    deleteCategory,
    getCategories,
} from "@/services/category.service";

import { CategoryTable } from "@/components/categories/CategoryTable";
import { CategoryForm } from "@/components/categories/CategoryForm";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
    Card,
    CardContent,
} from "@/components/ui/card";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/context/AuthContext";
import axios from "axios";

export default function CategoriesPage() {
    const { isAdmin, loading: authLoading } = useAuth();
    const [categories, setCategories] =
        useState<Category[]>([]);

    const [search, setSearch] =
        useState("");

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [openCreateDialog, setOpenCreateDialog] =
        useState(false);

    const [openEditDialog, setOpenEditDialog] =
        useState(false);

    const [selectedCategory, setSelectedCategory] =
        useState<Category | null>(null);

    const [
        openDeleteDialog,
        setOpenDeleteDialog,
    ] = useState(false);

    const [
        categoryToDelete,
        setCategoryToDelete,
    ] = useState<Category | null>(null);

    const [
        deleteLoading,
        setDeleteLoading,
    ] = useState(false);

    const [
        deleteError,
        setDeleteError,
    ] = useState("");

    useEffect(() => {
        async function loadCategories() {
            try {
                setLoading(true);
                setError("");

                const data = await getCategories();

                setCategories(data);
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    setError(
                        "Failed to load categories."
                    );
                }
            } finally {
                setLoading(false);
            }
        }

        loadCategories();
    }, []);

    const filteredCategories = useMemo(() => {
        const value = search
            .toLowerCase()
            .trim();

        if (!value) {
            return categories;
        }

        return categories.filter((category) =>
            category.name
                .toLowerCase()
                .includes(value)
        );
    }, [categories, search]);

    function handleEditCategory(
        category: Category
    ) {
        setSelectedCategory(category);
        setOpenEditDialog(true);
    }

    function handleDeleteCategory(
        category: Category
    ) {
        setCategoryToDelete(category);
        setDeleteError("");
        setOpenDeleteDialog(true);
    }

    function handleCreateSuccess(
        category: Category
    ) {
        setCategories((previous) => [
            category,
            ...previous,
        ]);

        setOpenCreateDialog(false);
    }

    function handleEditSuccess(
        category: Category
    ) {
        setCategories((previous) =>
            previous.map((item) =>
                item.id === category.id
                    ? category
                    : item
            )
        );

        setOpenEditDialog(false);
        setSelectedCategory(null);
    }

    async function confirmDeleteCategory() {
        if (!categoryToDelete) {
            return;
        }

        try {
            setDeleteLoading(true);
            setDeleteError("");

            await deleteCategory(
                categoryToDelete.id
            );

            setCategories((previous) =>
                previous.filter(
                    (category) =>
                        category.id !==
                        categoryToDelete.id
                )
            );

            setOpenDeleteDialog(false);
            setCategoryToDelete(null);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                setDeleteError(
                    "Failed to delete category. Please try again."
                );
            }
        } finally {
            setDeleteLoading(false);
        }
    }

    /*
 * Wait until we know the user's role.
 */
    if (authLoading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Categories
                    </h1>

                    <p className="text-sm text-muted-foreground">
                        {isAdmin
                            ? "Manage the categories used to organize your products."
                            : "View categories available in your business."
                        }
                    </p>
                </div>

                {isAdmin && (
                    <Button
                        onClick={() =>
                            setOpenCreateDialog(true)
                        }
                    >
                        <Plus className="mr-2 size-4" />
                        Add Category
                    </Button>
                )}
            </div>


            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardContent className="flex items-center gap-4 p-6">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                            <Folder className="size-5 text-primary" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Total Categories
                            </p>

                            <p className="text-2xl font-semibold">
                                {categories.length}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                    placeholder="Search categories..."
                    value={search}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                    className="pl-9"
                />
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3">
                    <p className="text-sm text-destructive">
                        {error}
                    </p>
                </div>
            )}

            {/* Loading */}
            {loading ? (
                <div className="flex min-h-[300px] items-center justify-center">
                    <Loader2 className="size-6 animate-spin text-muted-foreground" />
                </div>
            ) : (
                <CategoryTable
                    categories={filteredCategories}
                    onEdit={handleEditCategory}
                    onDelete={handleDeleteCategory}
                    canManageCategories={isAdmin}
                />
            )}

            {/* Create Dialog */}
            {isAdmin && (
                <Dialog
                    open={openCreateDialog}
                    onOpenChange={setOpenCreateDialog}
                >
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>
                                Add Category
                            </DialogTitle>

                            <DialogDescription>
                                Create a category to organize your products.
                            </DialogDescription>
                        </DialogHeader>

                        <CategoryForm
                            onSuccess={handleCreateSuccess}
                            onCancel={() =>
                                setOpenCreateDialog(false)
                            }
                        />
                    </DialogContent>
                </Dialog>
            )}

            {/* Edit Dialog */}
            {isAdmin && (
                <Dialog
                    open={openEditDialog}
                    onOpenChange={setOpenEditDialog}
                >
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>
                                Edit Category
                            </DialogTitle>

                            <DialogDescription>
                                Update the category name.
                            </DialogDescription>
                        </DialogHeader>

                        {selectedCategory && (
                            <CategoryForm
                                category={selectedCategory}
                                onSuccess={handleEditSuccess}
                                onCancel={() =>
                                    setOpenEditDialog(false)
                                }
                            />
                        )}
                    </DialogContent>
                </Dialog>
            )}

            {/* Delete Dialog */}
            {isAdmin && (
                <Dialog
                    open={openDeleteDialog}
                    onOpenChange={setOpenDeleteDialog}
                >
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>
                                Delete Category
                            </DialogTitle>

                            <DialogDescription>
                                Are you sure you want to delete this category?
                                This action cannot be undone.
                            </DialogDescription>
                        </DialogHeader>

                        {categoryToDelete && (
                            <div className="rounded-lg border bg-muted/50 p-4">
                                <p className="font-medium">
                                    {categoryToDelete.name}
                                </p>
                            </div>
                        )}

                        {deleteError && (
                            <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2">
                                <p className="text-sm text-destructive">
                                    {deleteError}
                                </p>
                            </div>
                        )}

                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={deleteLoading}
                                onClick={() => {
                                    setOpenDeleteDialog(false);
                                    setCategoryToDelete(null);
                                    setDeleteError("");
                                }}
                            >
                                Cancel
                            </Button>

                            <Button
                                type="button"
                                variant="destructive"
                                disabled={deleteLoading}
                                onClick={
                                    confirmDeleteCategory
                                }
                            >
                                {deleteLoading && (
                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                )}

                                {deleteLoading
                                    ? "Deleting..."
                                    : "Delete Category"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}