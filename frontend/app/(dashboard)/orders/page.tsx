"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
    CheckCircle2,
    Clock3,
    Loader2,
    Plus,
    ShoppingCart,
    XCircle,
} from "lucide-react";

import axios from "axios";

import { Order, OrderStats } from "@/types/order";
import { Customer } from "@/types/customer";
import { Product } from "@/types/product";

import {
    getOrders,
    getOrderStats,
    deleteOrder,
} from "@/services/order.service";

import { getCustomers } from "@/services/customer.service";
import { getProducts } from "@/services/product.service";

import { OrderTable } from "@/components/orders/OrderTable";
import { OrderToolbar } from "@/components/orders/OrderToolbar";
import { OrderForm } from "@/components/orders/OrderForm";

import { Button } from "@/components/ui/button";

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

const EMPTY_STATS: OrderStats = {
    totalOrders: 0,
    totalSales: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
};

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [stats, setStats] = useState<OrderStats>(EMPTY_STATS);

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [initialLoading, setInitialLoading] = useState(true);
    const [fetching, setFetching] = useState(false);
    const [error, setError] = useState("");

    const [selectedOrder, setSelectedOrder] =
        useState<Order | null>(null);

    const [isOrderDialogOpen, setIsOrderDialogOpen] =
        useState(false);

    const [orderToDelete, setOrderToDelete] =
        useState<Order | null>(null);

    const [deleteLoading, setDeleteLoading] =
        useState(false);

    const [deleteError, setDeleteError] =
        useState("");

    // Ignore responses from outdated requests
    const requestId = useRef(0);

    // Debounce search (300ms) and go back to page 1
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    // Customers + products: loaded once
    useEffect(() => {
        Promise.all([getCustomers(), getProducts()])
            .then(([customersData, productsData]) => {
                setCustomers(customersData);
                setProducts(productsData);
            })
            .catch(() => {
                setError("Failed to load data. Please try again.");
            });
    }, []);

    // Stats: silent refresh, no spinner
    const loadStats = useCallback(async () => {
        try {
            setStats(await getOrderStats());
        } catch {
            // keep the old numbers if this fails
        }
    }, []);

    useEffect(() => {
        loadStats();
    }, [loadStats]);

    // Orders: reloaded when page or search changes
    const loadOrders = useCallback(async () => {
        const currentRequest = ++requestId.current;

        try {
            setFetching(true);
            setError("");

            const res = await getOrders({
                page,
                limit: LIMIT,
                search: debouncedSearch,
            });

            if (currentRequest !== requestId.current) {
                return;
            }

            setOrders(res.data);
            setTotal(res.total);
        } catch {
            if (currentRequest !== requestId.current) {
                return;
            }

            setError("Failed to load orders. Please try again.");
        } finally {
            if (currentRequest === requestId.current) {
                setFetching(false);
                setInitialLoading(false);
            }
        }
    }, [page, debouncedSearch]);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    function handleAdd() {
        setSelectedOrder(null);
        setIsOrderDialogOpen(true);
    }

    function handleEdit(order: Order) {
        setSelectedOrder(order);
        setIsOrderDialogOpen(true);
    }

    // No reload: update the table directly with the order returned by the server
    function handleOrderSuccess(saved?: Order) {
        const wasEditing = Boolean(selectedOrder);

        setIsOrderDialogOpen(false);
        setSelectedOrder(null);

        if (!saved) {
            loadOrders();
            loadStats();
            return;
        }

        setOrders((current) => {
            const exists = current.some((o) => o.id === saved.id);

            if (exists) {
                return current.map((o) =>
                    o.id === saved.id ? saved : o
                );
            }

            // New order goes on top, keep the page size
            return [saved, ...current].slice(0, LIMIT);
        });

        if (!wasEditing) {
            setTotal((t) => t + 1);
        }

        loadStats();
    }

    function handleDelete(order: Order) {
        setDeleteError("");
        setOrderToDelete(order);
    }

    async function confirmDeleteOrder() {
        if (!orderToDelete) {
            return;
        }

        try {
            setDeleteLoading(true);
            setDeleteError("");

            await deleteOrder(orderToDelete.id);

            const remaining = orders.length - 1;

            setOrders((currentOrders) =>
                currentOrders.filter(
                    (order) => order.id !== orderToDelete.id
                )
            );

            setTotal((t) => Math.max(0, t - 1));
            setOrderToDelete(null);
            loadStats();

            // Deleted the last item on this page: go back one page
            if (remaining === 0 && page > 1) {
                setPage((p) => p - 1);
            }
        } catch (error) {
            if (axios.isAxiosError(error)) {
                setDeleteError(
                    error.response?.data?.message ??
                    "Failed to delete order. Please try again."
                );
            } else {
                setDeleteError(
                    "Failed to delete order. Please try again."
                );
            }
        } finally {
            setDeleteLoading(false);
        }
    }

    // Full-page spinner only for the very first load
    if (initialLoading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    // Full-page error only if there is nothing to show
    if (error && orders.length === 0) {
        return (
            <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
                <p className="text-sm text-destructive">
                    {error}
                </p>

                <Button onClick={loadOrders}>
                    Try Again
                </Button>
            </div>
        );
    }

    const totalPages = Math.max(1, Math.ceil(total / LIMIT));

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Orders
                    </h1>

                    <p className="text-sm text-muted-foreground">
                        Manage your business orders.
                    </p>
                </div>

                <Button onClick={handleAdd}>
                    <Plus className="mr-2 size-4" />
                    Add Order
                </Button>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardContent className="flex items-center justify-between p-6">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Total Orders
                            </p>

                            <p className="mt-1 text-2xl font-semibold">
                                {stats.totalOrders}
                            </p>
                        </div>

                        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                            <ShoppingCart className="size-5 text-muted-foreground" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center justify-between p-6">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Pending
                            </p>

                            <p className="mt-1 text-2xl font-semibold">
                                {stats.pendingOrders}
                            </p>
                        </div>

                        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                            <Clock3 className="size-5 text-muted-foreground" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center justify-between p-6">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Completed
                            </p>

                            <p className="mt-1 text-2xl font-semibold">
                                {stats.completedOrders}
                            </p>
                        </div>

                        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                            <CheckCircle2 className="size-5 text-muted-foreground" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center justify-between p-6">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Cancelled
                            </p>

                            <p className="mt-1 text-2xl font-semibold">
                                {stats.cancelledOrders}
                            </p>
                        </div>

                        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                            <XCircle className="size-5 text-muted-foreground" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Toolbar */}
            <OrderToolbar
                search={search}
                onSearchChange={setSearch}
            />

            {/* Inline error (when we still have data to show) */}
            {error && orders.length > 0 && (
                <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2">
                    <p className="text-sm text-destructive">
                        {error}
                    </p>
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
                <OrderTable
                    orders={orders}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                    Page {page} of {totalPages} · {total} orders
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

            {/* Add / Edit Dialog */}
            <Dialog
                open={isOrderDialogOpen}
                onOpenChange={setIsOrderDialogOpen}
            >
                <DialogContent className="sm:max-w-[700px]">
                    <DialogHeader>
                        <DialogTitle>
                            {selectedOrder
                                ? "Edit Order"
                                : "Create Order"}
                        </DialogTitle>

                        <DialogDescription>
                            {selectedOrder
                                ? "Update the order information and items."
                                : "Create a new order for a customer."}
                        </DialogDescription>
                    </DialogHeader>

                    <OrderForm
                        order={selectedOrder ?? undefined}
                        customers={customers}
                        products={products}
                        onSuccess={handleOrderSuccess}
                        onCancel={() =>
                            setIsOrderDialogOpen(false)
                        }
                    />
                </DialogContent>
            </Dialog>

            {/* Delete Dialog */}
            <Dialog
                open={Boolean(orderToDelete)}
                onOpenChange={(open) => {
                    if (!open && !deleteLoading) {
                        setOrderToDelete(null);
                        setDeleteError("");
                    }
                }}
            >
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>
                            Delete Order
                        </DialogTitle>

                        <DialogDescription>
                            Are you sure you want to delete this
                            order? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>

                    {deleteError && (
                        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2">
                            <p className="text-sm text-destructive">
                                {deleteError}
                            </p>
                        </div>
                    )}

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                                setOrderToDelete(null)
                            }
                            disabled={deleteLoading}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmDeleteOrder}
                            disabled={deleteLoading}
                        >
                            {deleteLoading && (
                                <Loader2 className="mr-2 size-4 animate-spin" />
                            )}

                            {deleteLoading
                                ? "Deleting..."
                                : "Delete Order"}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}