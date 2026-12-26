"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Category } from "@/types/category";

import {
    categorySchema,
    CategoryFormData,
} from "@/schemas/category.schema";

import {
    createCategory,
    updateCategory,
} from "@/services/category.service";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import axios from "axios";

interface CategoryFormProps {
    category?: Category;
    onSuccess: (category: Category) => void;
    onCancel: () => void;
}

export function CategoryForm({
    category,
    onSuccess,
    onCancel,
}: CategoryFormProps) {
    const [serverError, setServerError] =
        useState("");

    const {
        register,
        handleSubmit,
        reset,
        formState: {
            errors,
            isSubmitting,
        },
    } = useForm<CategoryFormData>({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            name: category?.name ?? "",
        },
    });

    useEffect(() => {
        reset({
            name: category?.name ?? "",
        });

        setServerError("");
    }, [category, reset]);

    async function onSubmit(
        data: CategoryFormData
    ) {
        setServerError("");

        try {
            if (category) {
                await updateCategory(
                    category.id,
                    data
                );

                const updatedCategory: Category = {
                    ...category,
                    ...data,
                };

                onSuccess(updatedCategory);

                return;
            }

            const newCategory =
                await createCategory(data);

            onSuccess(newCategory);
        } catch (error) {

            if (axios.isAxiosError(error)) {
                setServerError(
                    category
                        ? "Failed to update category. Please try again."
                        : "Failed to create category. Please try again."
                );
            }
        }
    }

    const isEditMode = Boolean(category);

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
        >
            <div className="space-y-2">
                <Label htmlFor="name">
                    Category Name
                </Label>

                <Input
                    id="name"
                    placeholder="Electronics"
                    {...register("name")}
                    disabled={isSubmitting}
                />

                {errors.name && (
                    <p className="text-sm text-destructive">
                        {errors.name.message}
                    </p>
                )}
            </div>

            {serverError && (
                <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2">
                    <p className="text-sm text-destructive">
                        {serverError}
                    </p>
                </div>
            )}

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
                            : "Create Category"}
                </Button>
            </div>
        </form>
    );
}