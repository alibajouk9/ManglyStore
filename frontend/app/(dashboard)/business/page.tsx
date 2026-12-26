"use client";

import { useEffect, useMemo, useState } from "react";

import {
    Building2,
    CheckCircle2,
    Loader2,
    Plus,
    Ban,
} from "lucide-react";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { BusinessForm } from "@/components/business/BusinessForm";
import { BusinessTable } from "@/components/business/BusinessTable";
import { BusinessToolbar } from "@/components/business/BusinessToolbar";

import { Business } from "@/types/business";

import {
    getBusinesses,
    deleteBusiness,
} from "@/services/business.service";
import axios from "axios";

export default function BusinessPage() {
    const [businesses, setBusinesses] = useState<Business[]>(
        []
    );

    const [search, setSearch] = useState("");

    const [openCreateDialog, setOpenCreateDialog] =
        useState(false);

    const [openEditDialog, setOpenEditDialog] =
        useState(false);

    const [selectedBusiness, setSelectedBusiness] =
        useState<Business | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [openDeleteDialog, setOpenDeleteDialog] =
        useState(false);

    const [businessToDelete, setBusinessToDelete] =
        useState<Business | null>(null);

    const [deleteLoading, setDeleteLoading] =
        useState(false);

    const [deleteError, setDeleteError] = useState("");

    const activeBusinesses = businesses.filter(
        (business) =>
            business.status.toLowerCase() === "active"
    ).length;

    const blockedBusinesses = businesses.filter(
        (business) =>
            business.status.toLowerCase() === "blocked"
    ).length;

    useEffect(() => {
        async function loadBusinesses() {
            try {
                setLoading(true);
                setError("");

                const data = await getBusinesses();

                setBusinesses(data);
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    setError(
                        "Failed to load businesses."
                    );
                }
            } finally {
                setLoading(false);
            }
        }

        loadBusinesses();
    }, []);

    const filteredBusinesses = useMemo(() => {
        const searchValue = search
            .toLowerCase()
            .trim();

        if (!searchValue) {
            return businesses;
        }

        return businesses.filter((business) => {
            return (
                business.name
                    .toLowerCase()
                    .includes(searchValue) ||
                business.email
                    .toLowerCase()
                    .includes(searchValue) ||
                business.phone
                    .toLowerCase()
                    .includes(searchValue) ||
                business.address
                    .toLowerCase()
                    .includes(searchValue)
            );
        });
    }, [businesses, search]);

    function handleEditBusiness(
        business: Business
    ) {
        setSelectedBusiness(business);
        setOpenEditDialog(true);
    }

    function handleDeleteBusiness(
        business: Business
    ) {
        setBusinessToDelete(business);
        setDeleteError("");
        setOpenDeleteDialog(true);
    }

    async function confirmDeleteBusiness() {
        if (!businessToDelete) {
            return;
        }

        try {
            setDeleteLoading(true);
            setDeleteError("");

            await deleteBusiness(
                businessToDelete.id
            );

            setBusinesses((previous) =>
                previous.filter(
                    (business) =>
                        business.id !==
                        businessToDelete.id
                )
            );

            setOpenDeleteDialog(false);
            setBusinessToDelete(null);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                setDeleteError(
                    "Failed to delete business. Please try again."
                );
            }
            } finally {
                setDeleteLoading(false);
            }
        }

        return (
            <div className="flex flex-1 flex-col gap-6 p-6">
                {/* Page Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Organizations
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage businesses and their information.
                        </p>
                    </div>

                    <Button
                        onClick={() =>
                            setOpenCreateDialog(true)
                        }
                    >
                        <Plus className="mr-2 size-4" />
                        Add Business
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid gap-4 md:grid-cols-3">
                    {/* Total Businesses */}
                    <Card>
                        <CardContent className="flex items-center gap-4 p-6">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                                <Building2 className="size-5 text-primary" />
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Total Businesses
                                </p>

                                <p className="text-2xl font-semibold">
                                    {businesses.length}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Active */}
                    <Card>
                        <CardContent className="flex items-center gap-4 p-6">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                                <CheckCircle2 className="size-5 text-muted-foreground" />
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Active
                                </p>

                                <p className="text-2xl font-semibold">
                                    {activeBusinesses}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Blocked */}
                    <Card>
                        <CardContent className="flex items-center gap-4 p-6">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                                <Ban className="size-5 text-muted-foreground" />
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Blocked
                                </p>

                                <p className="text-2xl font-semibold">
                                    {blockedBusinesses}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Search */}
                <BusinessToolbar
                    search={search}
                    onSearchChange={setSearch}
                />

                {/* Content */}
                {loading ? (
                    <div className="rounded-lg border bg-background p-10 text-center">
                        <Loader2 className="mx-auto size-5 animate-spin text-muted-foreground" />

                        <p className="mt-3 text-sm text-muted-foreground">
                            Loading businesses...
                        </p>
                    </div>
                ) : error ? (
                    <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-10 text-center">
                        <p className="text-sm text-destructive">
                            {error}
                        </p>
                    </div>
                ) : (
                    <BusinessTable
                        businesses={filteredBusinesses}
                        onEdit={handleEditBusiness}
                        onDelete={handleDeleteBusiness}
                    />
                )}

                {/* Create Business Dialog */}
                <Dialog
                    open={openCreateDialog}
                    onOpenChange={setOpenCreateDialog}
                >
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>
                                Add Business
                            </DialogTitle>

                            <DialogDescription>
                                Add a new business to the system.
                            </DialogDescription>
                        </DialogHeader>

                        <BusinessForm
                            onSuccess={(business) => {
                                setBusinesses(
                                    (previous) => [
                                        business,
                                        ...previous,
                                    ]
                                );

                                setOpenCreateDialog(false);
                            }}
                            onCancel={() => {
                                setOpenCreateDialog(false);
                            }}
                        />
                    </DialogContent>
                </Dialog>

                {/* Edit Business Dialog */}
                <Dialog
                    open={openEditDialog}
                    onOpenChange={setOpenEditDialog}
                >
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>
                                Edit Business
                            </DialogTitle>

                            <DialogDescription>
                                Update the business information.
                            </DialogDescription>
                        </DialogHeader>

                        {selectedBusiness && (
                            <BusinessForm
                                business={selectedBusiness}
                                onSuccess={(updatedBusiness) => {
                                    setBusinesses(
                                        (previous) =>
                                            previous.map(
                                                (business) =>
                                                    business.id ===
                                                        updatedBusiness.id
                                                        ? updatedBusiness
                                                        : business
                                            )
                                    );

                                    setOpenEditDialog(
                                        false
                                    );

                                    setSelectedBusiness(
                                        null
                                    );
                                }}
                                onCancel={() => {
                                    setOpenEditDialog(
                                        false
                                    );

                                    setSelectedBusiness(
                                        null
                                    );
                                }}
                            />
                        )}
                    </DialogContent>
                </Dialog>

                {/* Delete Business Dialog */}
                <Dialog
                    open={openDeleteDialog}
                    onOpenChange={setOpenDeleteDialog}
                >
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>
                                Delete Business
                            </DialogTitle>

                            <DialogDescription>
                                Are you sure you want to delete
                                this business? This action cannot
                                be undone.
                            </DialogDescription>
                        </DialogHeader>

                        {businessToDelete && (
                            <div className="rounded-lg border bg-muted/50 p-4">
                                <p className="font-medium">
                                    {businessToDelete.name}
                                </p>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    {businessToDelete.email}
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
                                    setOpenDeleteDialog(
                                        false
                                    );

                                    setBusinessToDelete(
                                        null
                                    );

                                    setDeleteError("");
                                }}
                                disabled={deleteLoading}
                            >
                                Cancel
                            </Button>

                            <Button
                                type="button"
                                variant="destructive"
                                onClick={
                                    confirmDeleteBusiness
                                }
                                disabled={deleteLoading}
                            >
                                {deleteLoading && (
                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                )}

                                {deleteLoading
                                    ? "Deleting..."
                                    : "Delete Business"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        );
    }