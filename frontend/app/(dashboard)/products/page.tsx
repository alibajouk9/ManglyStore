"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
    Loader2,
    Package,
    Plus,
    Search,
} from "lucide-react";

import axios from "axios";

import { useAuth } from "@/context/AuthContext";

import { Product, ProductStats } from "@/types/product";
import { Category } from "@/types/category";

import {
    getProductsPage,
    getProductStats,
    deleteProduct,
} from "@/services/product.service";

import { getCategories } from "@/services/category.service";

import { ProductTable } from "@/components/products/ProductTable";
import { ProductForm } from "@/components/products/ProductForm";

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

const LIMIT = 20;

const EMPTY_STATS: ProductStats = { total: 0, active: 0, inactive: 0 };

export default function ProductsPage() {
    const { isAdmin, loading: authLoading } = useAuth();

    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [stats, setStats] = useState<ProductStats>(EMPTY_STATS);

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [initialLoading, setInitialLoading] = useState(true);
    const [fetching, setFetching] = useState(false);
    const [error, setError] = useState("");

    const [openCreateDialog, setOpenCreateDialog] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [productToDelete, setProductToDelete] = useState<Product | null>(null);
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

    // Categories: loaded once
    useEffect(() => {
        getCategories()
            .then(setCategories)
            .catch(() => setError("Failed to load categories."));
    }, []);

    // Stats: silent refresh
    const loadStats = useCallback(async () => {
        try {
            setStats(await getProductStats());
        } catch {
            // keep old numbers
        }
    }, []);

    useEffect(() => {
        loadStats();
    }, [loadStats]);

    // Products: reloaded when page or search changes
    const loadProducts = useCallback(async () => {
        const currentRequest = ++requestId.current;

        try {
            setFetching(true);
            setError("");

            const res = await getProductsPage({
                page,
                limit: LIMIT,
                search: debouncedSearch,
            });

            if (currentRequest !== requestId.current) return;

            setProducts(res.data);
            setTotal(res.total);
        } catch {
            if (currentRequest !== requestId.current) return;

            setError("Failed to load products.");
        } finally {
            if (currentRequest === requestId.current) {
                setFetching(false);
                setInitialLoading(false);
            }
        }
    }, [page, debouncedSearch]);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    function handleEditProduct(product: Product) {
        setSelectedProduct(product);
        setOpenEditDialog(true);
    }

    function handleDeleteProduct(product: Product) {
        setProductToDelete(product);
        setDeleteError("");
        setOpenDeleteDialog(true);
    }

    function handleCreateSuccess(saved?: Product) {
        setOpenCreateDialog(false);

        if (!saved) {
            loadProducts();
            loadStats();
            return;
        }

        // Shown on top for now; the list is sorted by name on the next load
        setProducts((previous) => [saved, ...previous].slice(0, LIMIT));
        setTotal((t) => t + 1);
        loadStats();
    }

    function handleEditSuccess(saved?: Product) {
        setOpenEditDialog(false);
        setSelectedProduct(null);

        if (!saved) {
            loadProducts();
            loadStats();
            return;
        }

        setProducts((previous) =>
            previous.map((product) =>
                product.id === saved.id ? saved : product
            )
        );
        loadStats();
    }

    async function confirmDeleteProduct() {
        if (!productToDelete) return;

        try {
            setDeleteLoading(true);
            setDeleteError("");

            await deleteProduct(productToDelete.id);

            const remaining = products.length - 1;

            setProducts((previous) =>
                previous.filter((product) => product.id !== productToDelete.id)
            );
            setTotal((t) => Math.max(0, t - 1));

            setOpenDeleteDialog(false);
            setProductToDelete(null);
            loadStats();

            if (remaining === 0 && page > 1) {
                setPage((p) => p - 1);
            }
        } catch (error) {
            if (axios.isAxiosError(error)) {
                setDeleteError(
                    error.response?.data?.message ??
                        "Failed to delete product. Please try again."
                );
            } else {
                setDeleteError("Failed to delete product. Please try again.");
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

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Products
                    </h1>

                    <p className="text-sm text-muted-foreground">
                        {isAdmin
                            ? "Manage your products and organize them by category."
                            : "View products available in your business."}
                    </p>
                </div>

                {isAdmin && (
                    <Button
                        onClick={() => setOpenCreateDialog(true)}
                        disabled={categories.length === 0}
                    >
                        <Plus className="mr-2 size-4" />
                        Add Product
                    </Button>
                )}
            </div>

            {/* No Categories */}
            {isAdmin && categories.length === 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
                    <p className="text-sm text-amber-800">
                        You need to create at least one category before
                        creating a product.
                    </p>
                </div>
            )}

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardContent className="flex items-center gap-4 p-6">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                            <Package className="size-5 text-primary" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Total Products
                            </p>

                            <p className="text-2xl font-semibold">
                                {stats.total}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center gap-4 p-6">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                            <Package className="size-5 text-muted-foreground" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Active Products
                            </p>

                            <p className="text-2xl font-semibold">
                                {stats.active}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center gap-4 p-6">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                            <Package className="size-5 text-muted-foreground" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Inactive Products
                            </p>

                            <p className="text-2xl font-semibold">
                                {stats.inactive}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                    placeholder="Search products..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="pl-9"
                />
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3">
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
                <ProductTable
                    products={products}
                    onEdit={handleEditProduct}
                    onDelete={handleDeleteProduct}
                    canManageProducts={isAdmin}
                />
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                    Page {page} of {totalPages} · {total} products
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
                            <DialogTitle>Add Product</DialogTitle>

                            <DialogDescription>
                                Create a new product for your catalog.
                            </DialogDescription>
                        </DialogHeader>

                        <ProductForm
                            categories={categories}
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
                    onOpenChange={setOpenEditDialog}
                >
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>Edit Product</DialogTitle>

                            <DialogDescription>
                                Update the product information.
                            </DialogDescription>
                        </DialogHeader>

                        {selectedProduct && (
                            <ProductForm
                                product={selectedProduct}
                                categories={categories}
                                onSuccess={handleEditSuccess}
                                onCancel={() => {
                                    setOpenEditDialog(false);
                                    setSelectedProduct(null);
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
                    onOpenChange={setOpenDeleteDialog}
                >
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Delete Product</DialogTitle>

                            <DialogDescription>
                                Are you sure you want to delete this
                                product? This action cannot be undone.
                            </DialogDescription>
                        </DialogHeader>

                        {productToDelete && (
                            <div className="rounded-lg border bg-muted/50 p-4">
                                <p className="font-medium">
                                    {productToDelete.name}
                                </p>

                                <p className="text-sm text-muted-foreground">
                                    {productToDelete.category.name}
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
                                variant="outline"
                                disabled={deleteLoading}
                                onClick={() => {
                                    setOpenDeleteDialog(false);
                                    setProductToDelete(null);
                                    setDeleteError("");
                                }}
                            >
                                Cancel
                            </Button>

                            <Button
                                variant="destructive"
                                disabled={deleteLoading}
                                onClick={confirmDeleteProduct}
                            >
                                {deleteLoading && (
                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                )}

                                {deleteLoading
                                    ? "Deleting..."
                                    : "Delete Product"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}