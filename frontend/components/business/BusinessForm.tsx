"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Business } from "@/types/business";

import {
    businessSchema,
    BusinessFormData,
} from "@/schemas/business.schema";

import {
    createBusiness,
    updateBusiness,
} from "@/services/business.service";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import axios from "axios";

interface BusinessFormProps {
    business?: Business;
    onSuccess: (business: Business) => void;
    onCancel: () => void;
}

export function BusinessForm({
    business,
    onSuccess,
    onCancel,
}: BusinessFormProps) {
    const [serverError, setServerError] = useState("");

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: {
            errors,
            isSubmitting,
        },
    } = useForm<BusinessFormData>({
        resolver: zodResolver(businessSchema),
        defaultValues: {
            name: business?.name ?? "",
            email: business?.email ?? "",
            phone: business?.phone ?? "",
            address: business?.address ?? "",
            status: business?.status ?? "active",
        },
    });

    const status = watch("status");

    useEffect(() => {
        reset({
            name: business?.name ?? "",
            email: business?.email ?? "",
            phone: business?.phone ?? "",
            address: business?.address ?? "",
            status: business?.status ?? "active",
        });

        setServerError("");
    }, [business, reset]);

    async function onSubmit(data: BusinessFormData) {
        setServerError("");

        try {
            if (business) {
                const updatedBusiness =
                    await updateBusiness(
                        business.id,
                        {
                            name: data.name,
                            email: data.email,
                            phone: data.phone,
                            address: data.address,
                            status: data.status as Business["status"],
                        }
                    );

                onSuccess(updatedBusiness);
                return;
            }

            const newBusiness = await createBusiness({
                name: data.name,
                email: data.email,
                phone: data.phone,
                address: data.address,
            });

            onSuccess(newBusiness);
        } catch (error) {
            console.error(error);

            if (axios.isAxiosError(error)) {
                setServerError(
                    error.response?.data?.message
                );
            }
        }
    }

    const isEditMode = Boolean(business);

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
        >
            {/* Business Name */}
            <div className="space-y-2">
                <Label htmlFor="name">
                    Business Name
                </Label>

                <Input
                    id="name"
                    placeholder="Acme Corporation"
                    {...register("name")}
                    disabled={isSubmitting}
                />

                {errors.name && (
                    <p className="text-sm text-destructive">
                        {errors.name.message}
                    </p>
                )}
            </div>

            {/* Email */}
            <div className="space-y-2">
                <Label htmlFor="email">
                    Email
                </Label>

                <Input
                    id="email"
                    type="email"
                    placeholder="contact@acme.com"
                    {...register("email")}
                    disabled={isSubmitting}
                />

                {errors.email && (
                    <p className="text-sm text-destructive">
                        {errors.email.message}
                    </p>
                )}
            </div>

            {/* Phone */}
            <div className="space-y-2">
                <Label htmlFor="phone">
                    Phone
                </Label>

                <Input
                    id="phone"
                    placeholder="+961 70 123 456"
                    {...register("phone")}
                    disabled={isSubmitting}
                />

                {errors.phone && (
                    <p className="text-sm text-destructive">
                        {errors.phone.message}
                    </p>
                )}
            </div>

            {/* Address */}
            <div className="space-y-2">
                <Label htmlFor="address">
                    Address
                </Label>

                <Input
                    id="address"
                    placeholder="Beirut, Lebanon"
                    {...register("address")}
                    disabled={isSubmitting}
                />

                {errors.address && (
                    <p className="text-sm text-destructive">
                        {errors.address.message}
                    </p>
                )}
            </div>

            {/* Status */}
            {isEditMode && (
                <div className="space-y-2">
                    <Label htmlFor="status">
                        Status
                    </Label>

                    <Select
                        value={status}
                        onValueChange={(value) => {
                            if (value) {
                                setValue("status", value, {
                                    shouldValidate: true,
                                });
                            }
                        }}
                        disabled={isSubmitting}
                    >
                        <SelectTrigger id="status">
                            <SelectValue placeholder="Select status" />
                        </SelectTrigger>

                        <SelectContent>
                            <SelectItem value="active">
                                Active
                            </SelectItem>

                            <SelectItem value="blocked">
                                Blocked
                            </SelectItem>
                        </SelectContent>
                    </Select>

                    {errors.status && (
                        <p className="text-sm text-destructive">
                            {errors.status.message}
                        </p>
                    )}
                </div>
            )}

            {/* Server Error */}
            {serverError && (
                <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2">
                    <p className="text-sm text-destructive">
                        {serverError}
                    </p>
                </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={isSubmitting}
                >
                    Cancel
                </Button>

                <Button
                    type="submit"
                    disabled={isSubmitting}
                >
                    {isSubmitting && (
                        <Loader2 className="mr-2 size-4 animate-spin" />
                    )}

                    {isSubmitting
                        ? isEditMode
                            ? "Saving..."
                            : "Creating..."
                        : isEditMode
                            ? "Save Changes"
                            : "Create Business"}
                </Button>
            </div>
        </form>
    );
}