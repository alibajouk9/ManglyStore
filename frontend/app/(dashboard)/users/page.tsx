"use client";

import { useEffect, useMemo, useState } from "react";

import {
    Loader2,
    Plus,
    Search,
    Users,
    ShieldCheck,
} from "lucide-react";

import { User } from "@/types/user";

import {
    getUsers,
    deleteUser,
} from "@/services/user.service";

import { UserTable } from "@/components/users/UserTable";
import { UserForm } from "@/components/users/UserForm";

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

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import axios from "axios";

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);

    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [selectedUser, setSelectedUser] =
        useState<User | null>(null);

    const [isDialogOpen, setIsDialogOpen] =
        useState(false);

    const [userToDelete, setUserToDelete] =
        useState<User | null>(null);

    const [deleteLoading, setDeleteLoading] =
        useState(false);

    async function loadUsers() {
        try {
            setLoading(true);
            setError(null);

            const data = await getUsers();

            setUsers(data);
        } catch (error: any) {
            if (axios.isAxiosError(error)) {
                setError(
                    "Failed to load users."
                );
            }
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        const value = search.toLowerCase().trim();

        if (!value) {
            return users;
        }

        return users.filter(
            (user) =>
                user.name.toLowerCase().includes(value) ||
                user.email.toLowerCase().includes(value) ||
                user.role.toLowerCase().includes(value)
        );
    }, [users, search]);

    const adminCount = useMemo(() => {
        return users.filter(
            (user) => user.role.toLowerCase() === "admin"
        ).length;
    }, [users]);

    const salesCount = useMemo(() => {
        return users.filter(
            (user) =>
                user.role.toLowerCase() === "sales" ||
                user.role
                    .toLowerCase()
                    .includes("sales")
        ).length;
    }, [users]);

    function handleAdd() {
        setSelectedUser(null);
        setIsDialogOpen(true);
    }

    function handleEdit(user: User) {
        setSelectedUser(user);
        setIsDialogOpen(true);
    }

    function handleFormSuccess() {
        setIsDialogOpen(false);
        setSelectedUser(null);
        loadUsers();
    }

    function handleDelete(user: User) {
        setUserToDelete(user);
    }

    async function confirmDelete() {
        if (!userToDelete) return;

        try {
            setDeleteLoading(true);

            await deleteUser(userToDelete.id);

            setUsers((current) =>
                current.filter(
                    (user) => user.id !== userToDelete.id
                )
            );

            setUserToDelete(null);
        } catch (error: any) {
            if (axios.isAxiosError(error)) {
                setError(
                    "Failed to delete user."
                );
            }

        } finally {
            setDeleteLoading(false);
        }
    }

    return (
        <div className="space-y-6 p-6">
            {/* Header */}

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Users
                    </h1>

                    <p className="text-muted-foreground">
                        Manage your business users and their roles.
                    </p>
                </div>

                <Button onClick={handleAdd}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add User
                </Button>
            </div>

            {/* Error */}

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                </div>
            )}

            {/* Stats */}

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardContent className="flex items-center justify-between p-6">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Total Users
                            </p>

                            <p className="mt-2 text-2xl font-bold">
                                {users.length}
                            </p>
                        </div>

                        <div className="rounded-lg bg-muted p-3">
                            <Users className="h-5 w-5" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center justify-between p-6">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Admins
                            </p>

                            <p className="mt-2 text-2xl font-bold">
                                {adminCount}
                            </p>
                        </div>

                        <div className="rounded-lg bg-muted p-3">
                            <ShieldCheck className="h-5 w-5" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center justify-between p-6">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Sales Representatives
                            </p>

                            <p className="mt-2 text-2xl font-bold">
                                {salesCount}
                            </p>
                        </div>

                        <div className="rounded-lg bg-muted p-3">
                            <Users className="h-5 w-5" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}

            <div className="flex items-center">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                    <Input
                        placeholder="Search users..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                        className="pl-9"
                    />
                </div>
            </div>

            {/* Table */}

            {loading ? (
                <div className="flex h-48 items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
            ) : (
                <UserTable
                    users={filteredUsers}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            )}

            {/* Add / Edit Dialog */}

            <Dialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
            >
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>
                            {selectedUser
                                ? "Edit User"
                                : "Add User"}
                        </DialogTitle>

                        <DialogDescription>
                            {selectedUser
                                ? "Update the user information below."
                                : "Create a new user for your business."}
                        </DialogDescription>
                    </DialogHeader>

                    <UserForm
                        user={selectedUser}
                        onSuccess={handleFormSuccess}
                        onCancel={() =>
                            setIsDialogOpen(false)
                        }
                    />
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}

            <AlertDialog
                open={!!userToDelete}
                onOpenChange={(open) => {
                    if (!open) {
                        setUserToDelete(null);
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Delete User?
                        </AlertDialogTitle>

                        <AlertDialogDescription>
                            Are you sure you want to delete{" "}
                            <span className="font-medium">
                                {userToDelete?.name}
                            </span>
                            ? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                        <AlertDialogCancel
                            disabled={deleteLoading}
                        >
                            Cancel
                        </AlertDialogCancel>

                        <AlertDialogAction
                            onClick={confirmDelete}
                            disabled={deleteLoading}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            {deleteLoading && (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}

                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}