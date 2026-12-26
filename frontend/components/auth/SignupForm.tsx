"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { signupSchema, SignupFormData } from "../../schemas/auth.schema";
import { signup } from "../../services/auth.service";

import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

import { Mail, Lock, User, Phone, MapPin, LayoutDashboard } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

export default function SignupForm() {
    const router = useRouter();

    const [errorMessage, setErrorMessage] = useState("");

    const {
        register,
        handleSubmit,
        formState: {
            errors,
            isSubmitting,
        },
    } = useForm<SignupFormData>({
        resolver: zodResolver(signupSchema),
    });

    async function onSubmit(data: SignupFormData) {
        setErrorMessage("")

        try {
            await signup(data);
            toast.success("Signup successfully!");
            router.push("/login");
        } catch (error) {
            if (axios.isAxiosError(error)) {
                setErrorMessage(
                    error.response?.data?.message || "Signup failed"
                );
            }
        }

    }

    return (
        <div className="min-h-screen grid lg:grid-cols-2">
            {/* Left Panel */}
            <div className="hidden lg:flex bg-slate-900 text-white flex-col justify-center px-16">


                <div className="flex items-center gap-3 mb-6">

                    <LayoutDashboard size={40} />

                    <h1 className="text-2xl font-bold">
                        Run your entire business from one place
                    </h1>

                </div>



                <p className="text-slate-300 text-lg mb-10">

                    Manage orders, products, inventory, customers and your team in a single dashboard.

                </p>



                <div className="space-y-5">

                    <div>
                        ✓ Track orders from placement to delivery
                    </div>

                    <div>
                        ✓ Keep products, categories and stock always in sync
                    </div>

                    <div>
                        ✓ Manage customers and team access with roles
                    </div>

                </div>


            </div>

            {/* Right Panel */}
            <div className="flex items-center justify-center bg-slate-100 p-6">
                <Card className="w-full max-w-md shadow-2xl border-0 rounded-3xl">
                    <CardContent className="p-8">
                        <h2 className="text-3xl font-bold">
                            Create Account
                        </h2>

                        <p className="text-gray-500 mt-2 mb-8">
                            Sign up to get started
                        </p>

                        <form
                            onSubmit={handleSubmit(onSubmit)}
                            className="space-y-6"
                        >
                            {/* Name */}
                            <div>
                                <Label>Name</Label>

                                <div className="relative mt-2">
                                    <User
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <Input
                                        className="pl-10"
                                        placeholder="Enter your name"
                                        {...register("name")}
                                    />
                                </div>

                                {errors.name && (
                                    <p className="text-sm text-red-500 mt-1">
                                        {errors.name.message}
                                    </p>
                                )}
                            </div>

                            {/* Email */}
                            <div>
                                <Label>Email</Label>

                                <div className="relative mt-2">
                                    <Mail
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <Input
                                        type="email"
                                        className="pl-10"
                                        placeholder="Enter your email"
                                        {...register("email")}
                                    />
                                </div>

                                {errors.email && (
                                    <p className="text-sm text-red-500 mt-1">
                                        {errors.email.message}
                                    </p>
                                )}
                            </div>

                            {/* Password */}
                            <div>
                                <Label>Password</Label>

                                <div className="relative mt-2">
                                    <Lock
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <Input
                                        type="password"
                                        className="pl-10"
                                        placeholder="Enter your password"
                                        {...register("password")}
                                    />
                                </div>

                                {errors.password && (
                                    <p className="text-sm text-red-500 mt-1">
                                        {errors.password.message}
                                    </p>
                                )}
                            </div>

                            {/* Phone */}
                            <div>
                                <Label>Phone</Label>

                                <div className="relative mt-2">
                                    <Phone
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <Input
                                        className="pl-10"
                                        placeholder="Enter your phone number"
                                        {...register("phone")}
                                    />
                                </div>

                                {errors.phone && (
                                    <p className="text-sm text-red-500 mt-1">
                                        {errors.phone.message}
                                    </p>
                                )}
                            </div>

                            {/* Address */}
                            <div>
                                <Label>Address</Label>

                                <div className="relative mt-2">
                                    <MapPin
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <Input
                                        className="pl-10"
                                        placeholder="Enter your address"
                                        {...register("address")}
                                    />
                                </div>

                                {errors.address && (
                                    <p className="text-sm text-red-500 mt-1">
                                        {errors.address.message}
                                    </p>
                                )}
                            </div>

                            {/* Backend Error */}
                            {errorMessage && (
                                <p className="text-sm text-center text-red-500">
                                    {errorMessage}
                                </p>
                            )}

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full h-11 rounded-xl"
                            >
                                {isSubmitting
                                    ? "Creating Account..."
                                    : "Create Account"}
                            </Button>

                            <p className="text-center text-sm">
                                Already have an account?

                                <a
                                    href="/login"
                                    className="ml-2 text-blue-600 font-semibold hover:underline"
                                >
                                    Login
                                </a>
                            </p>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}