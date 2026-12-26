"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { User } from "@/types/user";

import {
    userSchema,
    UserFormData,
} from "@/schemas/user.schema";

import {
    createUser,
    updateUser,
} from "@/services/user.service";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import axios from "axios";

interface UserFormProps {
    user?: User | null;
    onSuccess: () => void;
    onCancel: () => void;
}

export function UserForm({
    user,
    onSuccess,
    onCancel,
}: UserFormProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors },
    } = useForm<UserFormData>({
        resolver: zodResolver(userSchema),
        defaultValues: {
            name: user?.name ?? "",
            email: user?.email ?? "",
            password: "",
            role: user?.role ?? "",
        },
    });

    const role = watch("role");

    useEffect(() => {
        reset({
            name: user?.name ?? "",
            email: user?.email ?? "",
            password: "",
            role: user?.role ?? "",
        });

        setError(null);
    }, [user, reset]);

    async function onSubmit(data: UserFormData) {
        try {
            setLoading(true);
            setError(null);

            if (user) {
                await updateUser(user.id, data);
            } else {
                await createUser(data);
            }

            onSuccess();
        } catch (error: any) {
            if (axios.isAxiosError(error)) {
                setError(
                    error.response?.data?.message
                );
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
        >
            {error && (
                <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                </div>
            )}

            {/* Name */}

            <div className="space-y-2">
                <label
                    htmlFor="name"
                    className="text-sm font-medium"
                >
                    Name
                </label>

                <Input
                    id="name"
                    placeholder="John Doe"
                    {...register("name")}
                />

                {errors.name && (
                    <p className="text-sm text-red-500">
                        {errors.name.message}
                    </p>
                )}
            </div>

            {/* Email */}

            <div className="space-y-2">
                <label
                    htmlFor="email"
                    className="text-sm font-medium"
                >
                    Email
                </label>

                <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    {...register("email")}
                />

                {errors.email && (
                    <p className="text-sm text-red-500">
                        {errors.email.message}
                    </p>
                )}
            </div>

            {/* Password */}

            <div className="space-y-2">
                <label
                    htmlFor="password"
                    className="text-sm font-medium"
                >
                    {user ? "New Password" : "Password"}
                </label>

                <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    {...register("password")}
                />

                {errors.password && (
                    <p className="text-sm text-red-500">
                        {errors.password.message}
                    </p>
                )}
            </div>

            {/* Role */}

            <div className="space-y-2">
                <label className="text-sm font-medium">
                    Role
                </label>

                <Select
                    value={role}
                    onValueChange={(value) => {
                        if (value) {
                            setValue("role", value, {
                                shouldValidate: true,
                            });
                        }

                    }}

                >
                    <SelectTrigger>
                        <SelectValue placeholder="Select a role" />
                    </SelectTrigger>

                    <SelectContent>
                        <SelectItem value="admin">
                            Admin
                        </SelectItem>

                        <SelectItem value="sales">
                            Sales Representative
                        </SelectItem>
                    </SelectContent>
                </Select>

                {errors.role && (
                    <p className="text-sm text-red-500">
                        {errors.role.message}
                    </p>
                )}
            </div>

            {/* Buttons */}

            <div className="flex justify-end gap-3 pt-4">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancel
                </Button>

                <Button
                    type="submit"
                    disabled={loading}
                >
                    {loading && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}

                    {user ? "Update User" : "Create User"}
                </Button>
            </div>
        </form>
    );
}