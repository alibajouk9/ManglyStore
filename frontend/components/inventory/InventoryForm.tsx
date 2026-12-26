"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";

import {
    inventorySchema,
    InventoryFormData,
} from "@/schemas/inventory.schema";

import { Inventory } from "@/types/inventory";
import { Product } from "@/types/product";

import {
    createInventory,
    updateInventory,
} from "@/services/inventory.service";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface InventoryFormProps {
    products: Product[];

    inventory?: Inventory | null;

    onSuccess: (inventory?: Inventory) => void;

    onCancel: () => void;
}

export function InventoryForm({
    products,
    inventory,
    onSuccess,
    onCancel,
}: InventoryFormProps) {
    const [serverError, setServerError] = useState("");

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        reset,
        formState: {
            errors,
            isSubmitting,
        },
    } = useForm<InventoryFormData>({
        resolver: zodResolver(inventorySchema),

        defaultValues: {
            productId: inventory?.product.id ?? "",
            quantity: inventory?.quantity ?? 0,
        },
    });

    const productId = watch("productId");

    useEffect(() => {
        if (inventory) {
            reset({
                productId: inventory.product.id,
                quantity: inventory.quantity,
            });

            setServerError("");
        } else {
            reset({
                productId: "",
                quantity: 0,
            });
        }
    }, [inventory, reset]);

    async function onSubmit(data: InventoryFormData) {
        setServerError("");

        try {
            if (inventory) {
                const updated = await updateInventory(
                    inventory.id,
                    data
                );

                onSuccess(updated);
                return;
            }

            const created = await createInventory(data);

            onSuccess(created);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                setServerError(
                    error.response?.data?.message ??
                    (inventory
                        ? "Failed to update inventory. Please try again."
                        : "Failed to create inventory. Please try again.")
                );
            } else {
                setServerError("Something went wrong. Please try again.");
            }
        }
    }

    const isEditMode = Boolean(inventory);

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6"
        >
            {/* Product */}
            <div className="space-y-2">
                <label
                    htmlFor="productId"
                    className="text-sm font-medium"
                >
                    Product
                </label>

                <Select
                    value={productId}
                    onValueChange={(value) => {
                        if (value) {
                            setValue(
                                "productId",
                                value,
                                {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                }
                            );
                        }
                    }}
                    disabled={isSubmitting}
                >
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a product">
                            {products.find(
                                (product) => product.id === productId
                            )?.name}
                        </SelectValue>
                    </SelectTrigger>

                    <SelectContent>
                        {products.map((product) => (
                            <SelectItem
                                key={product.id}
                                value={product.id}
                            >
                                {product.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {errors.productId && (
                    <p className="text-sm text-destructive">
                        {errors.productId.message}
                    </p>
                )}
            </div>

            {/* Quantity */}
            <div className="space-y-2">
                <label
                    htmlFor="quantity"
                    className="text-sm font-medium"
                >
                    Quantity
                </label>

                <Input
                    id="quantity"
                    type="number"
                    min={0}
                    step={1}
                    placeholder="Enter quantity"
                    disabled={isSubmitting}
                    {...register("quantity", {
                        valueAsNumber: true,
                    })}
                />

                {errors.quantity && (
                    <p className="text-sm text-destructive">
                        {errors.quantity.message}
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
            <div className="flex justify-end gap-2">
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
                    {isSubmitting
                        ? isEditMode
                            ? "Updating..."
                            : "Adding..."
                        : isEditMode
                            ? "Update Inventory"
                            : "Add Inventory"}
                </Button>
            </div>
        </form>
    );
}