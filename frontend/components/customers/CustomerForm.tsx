"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Customer } from "@/types/customer";

import {
    customerSchema,
    CustomerFormData,
} from "@/schemas/customer.schema";

import {
    createCustomer,
    updateCustomer,
} from "@/services/customer.service";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import axios from "axios";

interface CustomerFormProps {
    customer?: Customer;
    onSuccess: (customer: Customer) => void;
    onCancel: () => void;
}

export function CustomerForm({
    customer,
    onSuccess,
    onCancel,
}: CustomerFormProps) {
    const [serverError, setServerError] = useState("");

    const {
        register,
        handleSubmit,
        reset,
        formState: {
            errors,
            isSubmitting,
        },
    } = useForm<CustomerFormData>({
        resolver: zodResolver(customerSchema),
        defaultValues: {
            name: customer?.name ?? "",
            phone: customer?.phone ?? "",
            address: customer?.address ?? "",
        },
    });

    useEffect(() => {
        reset({
            name: customer?.name ?? "",
            phone: customer?.phone ?? "",
            address: customer?.address ?? "",
        });

        setServerError("");
    }, [customer, reset]);

    async function onSubmit(data: CustomerFormData) {
        setServerError("");

        try {
            if (customer) {
                await updateCustomer(customer.id, data);

                const updatedCustomer: Customer = {
                    ...customer,
                    ...data,
                };

                onSuccess(updatedCustomer);
                return;
            }

            const newCustomer = await createCustomer(data);

            onSuccess(newCustomer);
        } catch (error) {

            if (axios.isAxiosError(error)) {
                setServerError(
                    customer
                        ? "Failed to update customer. Please try again."
                        : "Failed to create customer. Please try again."
                );
            }
        }
    }

    const isEditMode = Boolean(customer);

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
        >
            {/* Name */}
            <div className="space-y-2">
                <Label htmlFor="name">
                    Name
                </Label>

                <Input
                    id="name"
                    placeholder="John Smith"
                    {...register("name")}
                    disabled={isSubmitting}
                />

                {errors.name && (
                    <p className="text-sm text-destructive">
                        {errors.name.message}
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
                            : "Create Customer"}
                </Button>
            </div>
        </form>
    );
}