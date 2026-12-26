import { z } from "zod";

export const businessSchema = z.object({
    name: z
        .string()
        .min(2, "Business name must be at least 2 characters")
        .max(100, "Business name must not exceed 100 characters"),

    email: z
        .string()
        .email("Please enter a valid email address")
        .max(255, "Email must not exceed 255 characters"),

    phone: z
        .string()
        .min(6, "Phone number must be at least 6 characters")
        .max(20, "Phone number must not exceed 20 characters"),

    address: z
        .string()
        .min(3, "Address must be at least 3 characters")
        .max(255, "Address must not exceed 255 characters"),

    status: z.string().min(1, "Status is required"),
});

export type BusinessFormData = z.infer<
    typeof businessSchema
>;