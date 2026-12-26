import { z } from "zod";

export const customerSchema = z.object({
    name: z
        .string()
        .min(2, "Name must be at least 2 characters")
        .max(100, "Name must not exceed 100 characters"),

    phone: z
        .string()
        .min(6, "Phone number must be at least 6 characters")
        .max(20, "Phone number must not exceed 20 characters"),

    address: z
        .string()
        .min(3, "Address must be at least 3 characters")
        .max(255, "Address must not exceed 255 characters"),
});

export type CustomerFormData = z.infer<typeof customerSchema>;