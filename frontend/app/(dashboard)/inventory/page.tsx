"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
    Plus,
    Boxes,
    Loader2,
    PackageCheck,
    PackageX,
} from "lucide-react";

import axios from "axios";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import { InventoryForm } from "@/components/inventory/InventoryForm";
import { InventoryTable } from "@/components/inventory/InventoryTable";

import { Inventory, InventoryStats } from "@/types/inventory";
import { Product } from "@/types/product";

import {
    getInventoriesPage,
    getInventoryStats,
    deleteInventory,
} from "@/services/inventory.service";

import { getProducts } from "@/services/product.service";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { useAuth } from "@/context/AuthContext";

const LIMIT = 20;

const EMPTY_STATS: InventoryStats = {
    inStock: 0,
    lowStock: 0,
    outOfStock: 0,
};

export default function InventoryPage() {
    const { isAdmin, loading: authLoading } = useAuth();

    const [inventories, setInventories] = useState<Inventory[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [stats, setStats] = useState<InventoryStats>(EMPTY_STATS);

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [initialLoading, setInitialLoading] = useState(true);
    const [fetching, setFetching] = useState(false);
    const [error, setError] = useState("");

    const [openCreateDialog, setOpenCreateDialog] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [selectedInventory, setSelectedInventory] = useState<Inventory | null>(null);

    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [inventoryToDelete, setInventoryToDelete] = useState<Inventory | null>(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    // Ignore responses from outdated requests
    const requestId = useRef(0);

    // Debounce search and go back to page 1
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    // Products (for the form dropdown): loaded once
    useEffect(() => {
        getProducts()
            .then(setProducts)
            .catch(() => setError("Failed to load products."));
    }, []);

    // Stats: silent refresh
    const loadStats = useCallback(async () => {
        try {
            setStats(await getInventoryStats());
        } catch {
            // keep old numbers
        }
    }, []);

    useEffect(() => {
        loadStats();
    }, [loadStats]);

    // Inventories: reloaded when page or search changes
    const loadInventories = useCallback(async () => {
        const currentRequest = ++requestId.current;

        try {
            setFetching(true);
            setError("");

            const res = await getInventoriesPage({
                page,
                limit: LIMIT,
                search: debouncedSearch,
            });

            if (currentRequest !== requestId.current) return;

            setInventories(res.data);
            setTotal(res.total);
        } catch {
            if (currentRequest !== requestId.current) return;

            setError("Failed to load inventory.");
        } finally {
            if (currentRequest === requestId.current) {
                setFetching(false);
                setInitialLoading(false);
            }
        }
    }, [page, debouncedSearch]);

    useEffect(() => {
        loadInventories();
    }, [loadInventories]);

    function handleEditInventory(inventory: Inventory) {
        setSelectedInventory(inventory);
        setOpenEditDialog(true);
    }

    function handleDeleteInventory(inventory: Inventory) {
        setInventoryToDelete(inventory);
        setDeleteError("");
        setOpenDeleteDialog(true);
    }

    function handleCreateSuccess(saved?: Inventory) {
        setOpenCreateDialog(false);

        if (!saved) {
            loadInventories();
            loadStats();
            return;
        }

        // Shown on top for now; the list is sorted by product name on the next load
        setInventories((previous) => [saved, ...previous].slice(0, LIMIT));
        setTotal((t) => t + 1);
        loadStats();
    }

    function handleEditSuccess(saved?: Inventory) {
        setOpenEditDialog(false);
        setSelectedInventory(null);

        if (!saved) {
            loadInventories();
            loadStats();
            return;
        }

        setInventories((previous) =>
            previous.map((inventory) =>
                inventory.id === saved.id ? saved : inventory
            )
        );
        loadStats();
    }

    async function confirmDeleteInventory() {
        if (!inventoryToDelete) return;

        try {
            setDeleteLoading(true);
            setDeleteError("");

            await deleteInventory(inventoryToDelete.id);

            const remaining = inventories.length - 1;

            setInventories((previous) =>
                previous.filter((inventory) => inventory.id !== inventoryToDelete.id)
            );
            setTotal((t) => Math.max(0, t - 1));

            setOpenDeleteDialog(false);
            setInventoryToDelete(null);
            loadStats();

            if (remaining === 0 && page > 1) {
                setPage((p) => p - 1);
            }
        } catch (error) {
            if (axios.isAxiosError(error)) {
                setDeleteError(
                    error.response?.data?.message ??
                    "Failed to delete inventory. Please try again."
                );
            } else {
                setDeleteError("Failed to delete inventory. Please try again.");
            }
        } finally {
            setDeleteLoading(false);
        }
    }

    if (authLoading || initialLoading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    const totalPages = Math.max(1, Math.ceil(total / LIMIT));
    const totalProducts = stats.inStock + stats.lowStock + stats.outOfStock;

    return (
        <div className="flex flex-1 flex-col gap-6 p-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Inventory
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        {isAdmin
                            ? "Manage your product stock and inventory levels."
                            : "View product stock and inventory levels available in your business."}
                    </p>
                </div>

                {isAdmin && (
                    <Button
                        onClick={() => setOpenCreateDialog(true)}
                        disabled={products.length === 0}
                    >
                        <Plus className="mr-2 size-4" />
                        Add Inventory
                    </Button>
                )}
            </div>

            {/* Statistics */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardContent className="flex items-center gap-4 p-6">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                            <Boxes className="size-5 text-primary" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Total Products
                            </p>

                            <p className="text-2xl font-semibold">
                                {totalProducts}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center gap-4 p-6">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-950">
                            <PackageCheck className="size-5 text-green-600 dark:text-green-400" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                In Stock
                            </p>

                            <p className="text-2xl font-semibold">
                                {stats.inStock}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center gap-4 p-6">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-yellow-100 dark:bg-yellow-950">
                            <Boxes className="size-5 text-yellow-600 dark:text-yellow-400" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Low Stock
                            </p>

                            <p className="text-2xl font-semibold">
                                {stats.lowStock}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center gap-4 p-6">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-950">
                            <PackageX className="size-5 text-red-600 dark:text-red-400" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Out of Stock
                            </p>

                            <p className="text-2xl font-semibold">
                                {stats.outOfStock}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="w-full md:max-w-sm">
                    <Input
                        placeholder="Search products..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>

                <p className="text-sm text-muted-foreground">
                    {total} {total === 1 ? "product" : "products"}
                </p>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                    <p className="text-sm text-destructive">{error}</p>
                </div>
            )}

            {/* Table */}
            <div
                className={
                    fetching
                        ? "pointer-events-none opacity-60 transition-opacity"
                        : "transition-opacity"
                }
            >
                <InventoryTable
                    inventories={inventories}
                    onEdit={handleEditInventory}
                    onDelete={handleDeleteInventory}
                    canManageInventories={isAdmin}
                />
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                    Page {page} of {totalPages}
                </p>

                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page === 1 || fetching}
                        onClick={() => setPage((p) => p - 1)}
                    >
                        Previous
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= totalPages || fetching}
                        onClick={() => setPage((p) => p + 1)}
                    >
                        Next
                    </Button>
                </div>
            </div>

            {/* CREATE */}
            {isAdmin && (
                <Dialog
                    open={openCreateDialog}
                    onOpenChange={setOpenCreateDialog}
                >
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>Add Inventory</DialogTitle>

                            <DialogDescription>
                                Add stock for a product.
                            </DialogDescription>
                        </DialogHeader>

                        <InventoryForm
                            products={products}
                            onSuccess={handleCreateSuccess}
                            onCancel={() => setOpenCreateDialog(false)}
                        />
                    </DialogContent>
                </Dialog>
            )}

            {/* EDIT */}
            {isAdmin && (
                <Dialog
                    open={openEditDialog}
                    onOpenChange={(open) => {
                        setOpenEditDialog(open);

                        if (!open) {
                            setSelectedInventory(null);
                        }
                    }}
                >
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>Edit Inventory</DialogTitle>

                            <DialogDescription>
                                Update the product inventory quantity.
                            </DialogDescription>
                        </DialogHeader>

                        {selectedInventory && (
                            <InventoryForm
                                key={selectedInventory.id}
                                products={products}
                                inventory={selectedInventory}
                                onSuccess={handleEditSuccess}
                                onCancel={() => {
                                    setOpenEditDialog(false);
                                    setSelectedInventory(null);
                                }}
                            />
                        )}
                    </DialogContent>
                </Dialog>
            )}

            {/* DELETE */}
            {isAdmin && (
                <Dialog
                    open={openDeleteDialog}
                    onOpenChange={(open) => {
                        if (deleteLoading) {
                            return;
                        }

                        setOpenDeleteDialog(open);

                        if (!open) {
                            setInventoryToDelete(null);
                            setDeleteError("");
                        }
                    }}
                >
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Delete Inventory</DialogTitle>

                            <DialogDescription>
                                Are you sure you want to delete this
                                inventory? This action cannot be undone.
                            </DialogDescription>
                        </DialogHeader>

                        {inventoryToDelete && (
                            <div className="rounded-lg border bg-muted/50 p-4">
                                <p className="font-medium">
                                    {inventoryToDelete.product.name}
                                </p>

                                <p className="text-sm text-muted-foreground">
                                    Current quantity:{" "}
                                    {inventoryToDelete.quantity}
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
                                onClick={() => {
                                    setOpenDeleteDialog(false);
                                    setInventoryToDelete(null);
                                    setDeleteError("");
                                }}
                                disabled={deleteLoading}
                            >
                                Cancel
                            </Button>

                            <Button
                                type="button"
                                variant="destructive"
                                onClick={confirmDeleteInventory}
                                disabled={deleteLoading}
                            >
                                {deleteLoading && (
                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                )}

                                {deleteLoading
                                    ? "Deleting..."
                                    : "Delete Inventory"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}