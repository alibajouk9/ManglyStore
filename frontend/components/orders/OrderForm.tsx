"use client";

import { useEffect, useState } from "react";

import { Loader2, Plus, Trash2 } from "lucide-react";

import {
    useFieldArray,
    useForm,
} from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import axios from "axios";

import { Order } from "@/types/order";
import { Customer } from "@/types/customer";
import { Product } from "@/types/product";

import {
    orderSchema,
    OrderFormData,
} from "@/schemas/order.schema";

import {
    createOrder,
    updateOrder,
} from "@/services/order.service";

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

interface OrderFormProps {
    order?: Order;
    customers: Customer[];
    products: Product[];
    onSuccess: (order?: Order) => void;
    onCancel: () => void;
}

export function OrderForm({
    order,
    customers,
    products,
    onSuccess,
    onCancel,
}: OrderFormProps) {
    const [serverError, setServerError] = useState("");

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        control,
        formState: {
            errors,
            isSubmitting,
        },
    } = useForm<OrderFormData>({
        resolver: zodResolver(orderSchema),

        defaultValues: {
            customerId: order?.customer.id ?? "",

            items:
                order?.items.map((item) => ({
                    productId: item.productId,
                    quantity: item.quantity,
                })) ?? [
                    {
                        productId: "",
                        quantity: 1,
                    },
                ],

            status: order?.status ?? "pending",
        },
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "items",
    });

    useEffect(() => {
        reset({
            customerId: order?.customer.id ?? "",

            items:
                order?.items.map((item) => ({
                    productId: item.productId,
                    quantity: item.quantity,
                })) ?? [
                    {
                        productId: "",
                        quantity: 1,
                    },
                ],

            status: order?.status ?? "pending",
        });

        setServerError("");
    }, [order, reset]);

    async function onSubmit(data: OrderFormData) {
        setServerError("");

        try {
            if (order) {
                const updated = await updateOrder(order.id, {
                    customerId: data.customerId,
                    items: data.items,
                    status: data.status,
                });

                onSuccess(updated);

                return;
            }

            const newOrder = await createOrder({
                customerId: data.customerId,
                items: data.items,
            });

            onSuccess(newOrder);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                setServerError(
                    error.response?.data?.message ??
                        "Something went wrong. Please try again."
                );
            } else {
                setServerError("Something went wrong. Please try again.");
            }
        }
    }

    const isEditMode = Boolean(order);

    const selectedCustomer = watch("customerId");

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6"
        >
            {/* Customer */}
            <div className="space-y-2">
                <Label htmlFor="customer">
                    Customer
                </Label>

                <Select
                    value={selectedCustomer}
                    onValueChange={(value) =>
                        setValue("customerId", value ?? "")
                    }
                    disabled={isSubmitting}
                >
                    <SelectTrigger id="customer">
                        <SelectValue placeholder="Select customer">
                            {customers.find(
                                (customer) => customer.id === selectedCustomer
                            )?.name}
                        </SelectValue>
                    </SelectTrigger>

                    <SelectContent>
                        {customers.map((customer) => (
                            <SelectItem
                                key={customer.id}
                                value={customer.id}
                            >
                                {customer.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {errors.customerId && (
                    <p className="text-sm text-destructive">
                        {errors.customerId.message}
                    </p>
                )}
            </div>

            {/* Order Items */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <Label>Products</Label>

                        <p className="text-sm text-muted-foreground">
                            Add products to this order.
                        </p>
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            append({
                                productId: "",
                                quantity: 1,
                            })
                        }
                        disabled={isSubmitting}
                    >
                        <Plus className="mr-2 size-4" />
                        Add Product
                    </Button>
                </div>

                <div className="space-y-3">
                    {fields.map((field, index) => (
                        <div
                            key={field.id}
                            className="flex items-start gap-3 rounded-lg border p-3"
                        >
                            {/* Product */}
                            <div className="flex-1 space-y-2">
                                <Label>
                                    Product
                                </Label>

                                <Select
                                    value={watch(
                                        `items.${index}.productId`
                                    )}
                                    onValueChange={(value) =>
                                        setValue(
                                            `items.${index}.productId`,
                                            value ?? ""
                                        )
                                    }
                                    disabled={isSubmitting}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select product">
                                            {products.find(
                                                (product) =>
                                                    product.id ===
                                                    watch(`items.${index}.productId`)
                                            )?.name}
                                        </SelectValue>
                                    </SelectTrigger>

                                    <SelectContent>
                                        {products
                                            .filter((product) => product.isActive)
                                            .map((product) => (
                                                <SelectItem
                                                    key={product.id}
                                                    value={product.id}
                                                >
                                                    {product.name} — $
                                                    {Number.isInteger(product.price)
                                                        ? product.price
                                                        : product.price.toFixed(2)}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>

                                {errors.items?.[index]?.productId && (
                                    <p className="text-sm text-destructive">
                                        {
                                            errors.items[index]
                                                ?.productId?.message
                                        }
                                    </p>
                                )}
                            </div>

                            {/* Quantity */}
                            <div className="w-28 space-y-2">
                                <Label>
                                    Quantity
                                </Label>

                                <Input
                                    type="number"
                                    min={1}
                                    {...register(
                                        `items.${index}.quantity`,
                                        {
                                            valueAsNumber: true,
                                        }
                                    )}
                                    disabled={isSubmitting}
                                />

                                {errors.items?.[index]?.quantity && (
                                    <p className="text-sm text-destructive">
                                        {
                                            errors.items[index]
                                                ?.quantity?.message
                                        }
                                    </p>
                                )}
                            </div>

                            {/* Remove */}
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="mt-7 text-destructive hover:text-destructive"
                                onClick={() => remove(index)}
                                disabled={
                                    isSubmitting ||
                                    fields.length === 1
                                }
                            >
                                <Trash2 className="size-4" />

                                <span className="sr-only">
                                    Remove product
                                </span>
                            </Button>
                        </div>
                    ))}
                </div>

                {errors.items?.message && (
                    <p className="text-sm text-destructive">
                        {errors.items.message}
                    </p>
                )}
            </div>

            {/* Status - Edit only */}
            {isEditMode && (
                <div className="space-y-2">
                    <Label>
                        Status
                    </Label>

                    <Select
                        value={watch("status")}
                        onValueChange={(value) =>
                            setValue(
                                "status",
                                value ?? ""
                            )
                        }
                        disabled={isSubmitting}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                        </SelectTrigger>

                        <SelectContent>
                            <SelectItem value="pending">
                                Pending
                            </SelectItem>

                            <SelectItem value="completed">
                                Completed
                            </SelectItem>

                            <SelectItem value="cancelled">
                                Cancelled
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
                            : "Create Order"}
                </Button>
            </div>
        </form>
    );
}