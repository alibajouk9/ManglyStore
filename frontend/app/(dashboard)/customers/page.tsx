"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Users, Loader2, ShoppingCart, DollarSign } from "lucide-react";
import axios from "axios";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import { CustomerForm } from "@/components/customers/CustomerForm";

import { Customer, CustomerStats } from "@/types/customer";
import {
    getCustomersPage,
    getCustomerStats,
    deleteCustomer,
} from "@/services/customer.service";

import { CustomerTable } from "@/components/customers/CustomerTable";
import { CustomerToolbar } from "@/components/customers/CustomerToolbar";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const LIMIT = 20;

const EMPTY_STATS: CustomerStats = {
    totalCustomers: 0,
    totalOrders: 0,
    totalSpent: 0,
};

export default function CustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [stats, setStats] = useState<CustomerStats>(EMPTY_STATS);

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [initialLoading, setInitialLoading] = useState(true);
    const [fetching, setFetching] = useState(false);
    const [error, setError] = useState("");

    const [openCreateDialog, setOpenCreateDialog] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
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

    // Stats: silent refresh
    const loadStats = useCallback(async () => {
        try {
            setStats(await getCustomerStats());
        } catch {
            // keep old numbers
        }
    }, []);

    useEffect(() => {
        loadStats();
    }, [loadStats]);

    // Customers: reloaded when page or search changes
    const loadCustomers = useCallback(async () => {
        const currentRequest = ++requestId.current;

        try {
            setFetching(true);
            setError("");

            const res = await getCustomersPage({
                page,
                limit: LIMIT,
                search: debouncedSearch,
            });

            if (currentRequest !== requestId.current) return;

            setCustomers(res.data);
            setTotal(res.total);
        } catch {
            if (currentRequest !== requestId.current) return;

            setError("Failed to load customers.");
        } finally {
            if (currentRequest === requestId.current) {
                setFetching(false);
                setInitialLoading(false);
            }
        }
    }, [page, debouncedSearch]);

    useEffect(() => {
        loadCustomers();
    }, [loadCustomers]);

    function handleEditCustomer(customer: Customer) {
        setSelectedCustomer(customer);
        setOpenEditDialog(true);
    }

    function handleDeleteCustomer(customer: Customer) {
        setCustomerToDelete(customer);
        setDeleteError("");
        setOpenDeleteDialog(true);
    }

    async function confirmDeleteCustomer() {
        if (!customerToDelete) return;

        try {
            setDeleteLoading(true);
            setDeleteError("");

            await deleteCustomer(customerToDelete.id);

            const remaining = customers.length - 1;

            setCustomers((previous) =>
                previous.filter((customer) => customer.id !== customerToDelete.id)
            );
            setTotal((t) => Math.max(0, t - 1));

            setOpenDeleteDialog(false);
            setCustomerToDelete(null);
            loadStats();

            if (remaining === 0 && page > 1) {
                setPage((p) => p - 1);
            }
        } catch (error) {
            if (axios.isAxiosError(error)) {
                setDeleteError(
                    error.response?.data?.message ??
                    "Failed to delete customer. Please try again."
                );
            } else {
                setDeleteError("Failed to delete customer. Please try again.");
            }
        } finally {
            setDeleteLoading(false);
        }
    }

    if (initialLoading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    const totalPages = Math.max(1, Math.ceil(total / LIMIT));

    return (
        <div className="flex flex-1 flex-col gap-6 p-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Customers
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage your customers and their information.
                    </p>
                </div>

                <Button onClick={() => setOpenCreateDialog(true)}>
                    <Plus className="mr-2 size-4" />
                    Add Customer
                </Button>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardContent className="flex items-center gap-4 p-6">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                            <Users className="size-5 text-primary" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Total Customers
                            </p>

                            <p className="text-2xl font-semibold">
                                {stats.totalCustomers}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center gap-4 p-6">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                            <ShoppingCart className="size-5 text-muted-foreground" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Total Orders
                            </p>

                            <p className="text-2xl font-semibold">
                                {stats.totalOrders}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center gap-4 p-6">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                            <DollarSign className="size-5 text-muted-foreground" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Total Spent
                            </p>

                            <p className="text-2xl font-semibold">
                                ${stats.totalSpent.toLocaleString()}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <CustomerToolbar
                search={search}
                onSearchChange={setSearch}
            />

            {/* Content */}
            {error && customers.length === 0 ? (
                <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-10 text-center">
                    <p className="text-sm text-destructive">{error}</p>

                    <Button
                        variant="outline"
                        className="mt-4"
                        onClick={loadCustomers}
                    >
                        Try Again
                    </Button>
                </div>
            ) : (
                <>
                    {error && (
                        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3">
                            <p className="text-sm text-destructive">{error}</p>
                        </div>
                    )}

                    <div
                        className={
                            fetching
                                ? "pointer-events-none opacity-60 transition-opacity"
                                : "transition-opacity"
                        }
                    >
                        <CustomerTable
                            customers={customers}
                            onEdit={handleEditCustomer}
                            onDelete={handleDeleteCustomer}
                        />
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {page} of {totalPages} · {total} customers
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
                </>
            )}

            {/* Dialog for add customer */}
            <Dialog
                open={openCreateDialog}
                onOpenChange={setOpenCreateDialog}
            >
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Add Customer</DialogTitle>

                        <DialogDescription>
                            Add a new customer to your business.
                        </DialogDescription>
                    </DialogHeader>

                    <CustomerForm
                        onSuccess={(customer) => {
                            setCustomers((previous) =>
                                [customer, ...previous].slice(0, LIMIT)
                            );
                            setTotal((t) => t + 1);
                            setOpenCreateDialog(false);
                            loadStats();
                        }}
                        onCancel={() => setOpenCreateDialog(false)}
                    />
                </DialogContent>
            </Dialog>

            {/* Dialog for edit customer */}
            <Dialog
                open={openEditDialog}
                onOpenChange={setOpenEditDialog}
            >
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Edit Customer</DialogTitle>

                        <DialogDescription>
                            Update the customer's information.
                        </DialogDescription>
                    </DialogHeader>

                    {selectedCustomer && (
                        <CustomerForm
                            customer={selectedCustomer}
                            onSuccess={(updatedCustomer) => {
                                setCustomers((previous) =>
                                    previous.map((customer) =>
                                        customer.id === updatedCustomer.id
                                            ? updatedCustomer
                                            : customer
                                    )
                                );

                                setOpenEditDialog(false);
                                setSelectedCustomer(null);
                            }}
                            onCancel={() => {
                                setOpenEditDialog(false);
                                setSelectedCustomer(null);
                            }}
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Dialog for delete customer */}
            <Dialog
                open={openDeleteDialog}
                onOpenChange={setOpenDeleteDialog}
            >
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Delete Customer</DialogTitle>

                        <DialogDescription>
                            Are you sure you want to delete this customer?
                            This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>

                    {customerToDelete && (
                        <div className="rounded-lg border bg-muted/50 p-4">
                            <p className="font-medium">
                                {customerToDelete.name}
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
                                setCustomerToDelete(null);
                                setDeleteError("");
                            }}
                            disabled={deleteLoading}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmDeleteCustomer}
                            disabled={deleteLoading}
                        >
                            {deleteLoading && (
                                <Loader2 className="mr-2 size-4 animate-spin" />
                            )}

                            {deleteLoading
                                ? "Deleting..."
                                : "Delete Customer"}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}