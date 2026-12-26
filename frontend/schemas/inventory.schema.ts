import { z } from "zod";

export const inventorySchema = z.object({
    productId: z
        .string()
        .min(1, "Product is required"),

    quantity: z
        .number({
            error: "Quantity is required",
        })
        .int("Quantity must be a whole number")
        .min(0, "Quantity cannot be negative"),
});

export type InventoryFormData =
    z.infer<typeof inventorySchema>;