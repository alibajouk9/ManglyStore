// src/schemas/order.schema.ts

import { z } from "zod";

export const orderSchema = z.object({
    customerId: z
        .string()
        .min(1, "Customer is required"),

    items: z
        .array(
            z.object({
                productId: z
                    .string()
                    .min(1, "Product is required"),

                quantity: z
                    .number()
                    .int("Quantity must be a whole number")
                    .min(1, "Quantity must be at least 1"),
            })
        )
        .min(1, "At least one product is required"),

    status: z
        .string()
        .min(1, "Status is required"),
});

export type OrderFormData = z.infer<typeof orderSchema>;