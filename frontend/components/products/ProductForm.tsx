"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Product } from "@/types/product";
import { Category } from "@/types/category";

import {
    productSchema,
    ProductFormData,
} from "@/schemas/product.schema";

import {
    createProduct,
    updateProduct,
} from "@/services/product.service";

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

import { Switch } from "@/components/ui/switch";
import axios from "axios";

interface ProductFormProps {
    product?: Product;
    categories: Category[];
    onSuccess: () => void;
    onCancel: () => void;
}

export function ProductForm({
    product,
    categories,
    onSuccess,
    onCancel,
}: ProductFormProps) {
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
    } = useForm<ProductFormData>({
        resolver: zodResolver(productSchema),

        defaultValues: {
            name: product?.name ?? "",
            price: product?.price ?? 0,
            categoryId: product?.category.id ?? "",
            isActive: product?.isActive ?? true,
        },
    });

    const isActive = watch("isActive");
    const categoryId = watch("categoryId");

    useEffect(() => {
        reset({
            name: product?.name ?? "",
            price: product?.price ?? 0,
            categoryId: product?.category.id ?? "",
            isActive: product?.isActive ?? true,
        });

        setServerError("");
    }, [product, reset]);

    async function onSubmit(data: ProductFormData) {
        setServerError("");

        try {
            /*
             * EDIT PRODUCT
             */
            if (product) {
                await updateProduct(product.id, {
                    name: data.name,
                    price: data.price,
                    categoryId: data.categoryId,
                    isActive: data.isActive,
                });

                onSuccess();

                return;
            }

            /*
             * CREATE PRODUCT
             *
             * Backend returns 204 No Content,
             * so there is no product to receive here.
             */
            await createProduct({
                name: data.name,
                price: data.price,
                categoryId: data.categoryId,
                isActive: data.isActive,
            });

            onSuccess();
        } catch (error) {
            if (axios.isAxiosError(error)) {
                setServerError(
                    product
                        ? "Failed to update product. Please try again."
                        : "Failed to create product. Please try again."
                );
            }
        }
    }

    const isEditMode = Boolean(product);

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
        >
            {/* Product Name */}
            <div className="space-y-2">
                <Label htmlFor="name">
                    Product Name
                </Label>

                <Input
                    id="name"
                    placeholder="Wireless Mouse"
                    {...register("name")}
                    disabled={isSubmitting}
                />

                {errors.name && (
                    <p className="text-sm text-destructive">
                        {errors.name.message}
                    </p>
                )}
            </div>

            {/* Price */}
            <div className="space-y-2">
                <Label htmlFor="price">
                    Price
                </Label>

                <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="25.00"
                    {...register("price", {
                        valueAsNumber: true,
                    })}
                    disabled={isSubmitting}
                />

                {errors.price && (
                    <p className="text-sm text-destructive">
                        {errors.price.message}
                    </p>
                )}
            </div>

            {/* Category */}
            <div className="space-y-2">
                <Label>
                    Category
                </Label>

                <Select
                    value={categoryId || ""}
                    onValueChange={(value) => {
                        if (value != null) {
                            setValue(
                                "categoryId",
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
                    <SelectTrigger>
                        <SelectValue placeholder="Select a category" >
                            {categories.find(
                                (category) => category.id === categoryId
                            )?.name}
                        </SelectValue>
                    </SelectTrigger>

                    <SelectContent>
                        {categories.map(
                            (category) => (
                                <SelectItem
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
                                </SelectItem>
                            )
                        )}
                    </SelectContent>
                </Select>

                {errors.categoryId && (
                    <p className="text-sm text-destructive">
                        {errors.categoryId.message}
                    </p>
                )}
            </div>

            {/* Active */}
            <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-1">
                    <Label>
                        Active
                    </Label>

                    <p className="text-sm text-muted-foreground">
                        Allow this product to be used
                        in orders.
                    </p>
                </div>

                <Switch
                    checked={isActive}
                    onCheckedChange={(checked) => {
                        setValue(
                            "isActive",
                            checked,
                            {
                                shouldValidate: true,
                                shouldDirty: true,
                            }
                        );
                    }}
                    disabled={isSubmitting}
                />
            </div>

            {/* Server Error */}
            {serverError && (
                <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2">
                    <p className="text-sm text-destructive">
                        {serverError}
                    </p>
                </div>
            )}

            {/* Buttons */}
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
                            : "Create Product"}
                </Button>
            </div>
        </form>
    );
}