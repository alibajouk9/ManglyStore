"use client";

import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

import { Mail, Lock, LayoutDashboard } from "lucide-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
    loginSchema,
    LoginFormData
} from "../../schemas/auth.schema";

import { login } from "../../services/auth.service";


import { useRouter } from "next/navigation";
import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Link from "next/link";

export default function LoginForm() {


    const router = useRouter();

    const [errorMessage, setErrorMessage] = useState("");

    const {
        register,
        handleSubmit,
        formState: {
            errors,
            isSubmitting
        }

    } = useForm<LoginFormData>({

        resolver: zodResolver(loginSchema)

    });



    async function onSubmit(data: LoginFormData) {

        setErrorMessage("");

        try {
            await login(data);
            toast.success("Login successfully!");
            router.push("/dashboard");
        } catch (error) {
            if (axios.isAxiosError(error)) {
                setErrorMessage(
                    error.response?.data?.message || "Login failed"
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

                            Welcome Back

                        </h2>



                        <p className="text-gray-500 mt-2 mb-8">

                            Sign in to continue

                        </p>





                        <form
                            onSubmit={handleSubmit(onSubmit)}
                            className="space-y-6"
                        >




                            {/* Email */}


                            <div>


                                <Label>
                                    Email
                                </Label>



                                <div className="relative mt-2">


                                    <Mail
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />



                                    <Input

                                        className="pl-10"

                                        type="email"

                                        placeholder="Enter your email"

                                        {...register("email")}

                                    />


                                </div>



                                {
                                    errors.email && (

                                        <p className="text-sm text-red-500 mt-1">

                                            {errors.email.message}

                                        </p>

                                    )
                                }



                            </div>








                            {/* Password */}



                            <div>


                                <Label>
                                    Password
                                </Label>



                                <div className="relative mt-2">


                                    <Lock
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />



                                    <Input

                                        className="pl-10"

                                        type="password"

                                        placeholder="Enter your password"

                                        {...register("password")}

                                    />


                                </div>



                                {
                                    errors.password && (

                                        <p className="text-sm text-red-500 mt-1">

                                            {errors.password.message}

                                        </p>

                                    )
                                }



                            </div>


                            {/* Forgot password */}
                            <div className="flex justify-start -mt-2 mb-4">
                                <Link href="/forgot-password" className="text-sm font-medium text-gray-500 hover:text-gray-900 hover:underline">
                                    Forgot password?
                                </Link>
                            </div>


                            {
                                errorMessage && (

                                    <p className="text-sm text-red-500 text-center">
                                        {errorMessage}
                                    </p>

                                )
                            }




                            {/* Submit Button */}



                            <Button

                                type="submit"

                                disabled={isSubmitting}

                                className="w-full h-11 rounded-xl"

                            >

                                {
                                    isSubmitting
                                        ? "Logging in..."
                                        : "Login"
                                }


                            </Button>






                            {/* Signup Link */}



                            <p className="text-center text-sm mt-6">


                                Don't have an account?



                                <a

                                    href="/signup"

                                    className="ml-2 text-blue-600 font-semibold hover:underline"

                                >

                                    Create Account

                                </a>


                            </p>



                        </form>



                    </CardContent>


                </Card>


            </div>



        </div>

    );

}