import { z } from "zod";

export const productSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Product name is required")
        .max(
            100,
            "Product name must not exceed 100 characters"
        ),

    price: z
        .number({
            error: "Price is required",
        })
        .positive("Price must be greater than 0"),

    categoryId: z
        .string()
        .min(1, "Category is required"),

    isActive: z.boolean(),
});

export type ProductFormData =
    z.infer<typeof productSchema>;