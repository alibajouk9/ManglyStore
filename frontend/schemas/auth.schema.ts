import { z } from "zod";


export const loginSchema = z.object({

    email: z
        .string()
        .email("Invalid email address"),

    password: z
        .string()
        .min(6, "Password must be at least 6 characters")

});


export type LoginFormData = z.infer<typeof loginSchema>;


export const signupSchema = z.object({

    name: z
        .string()
        .min(2, "Name must be at least 2 characters"),

    email: z
        .string()
        .email("Invalid email address"),

    password: z
        .string()
        .min(6, "Password must be at least 6 characters"),
    phone: z
        .string()
        .min(7, "Phone must be at least 7 characters"),

    address: z
        .string()
        .min(5, "Address must be at least 5 characters"),

});


export type SignupFormData = z.infer<typeof signupSchema>;