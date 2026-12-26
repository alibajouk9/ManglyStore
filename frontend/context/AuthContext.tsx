"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from "react";

import { getCurrentUser } from "@/services/user.service";
import { CurrentUser } from "@/types/user";
import { ROLE } from "@/types/roles";

interface AuthContextType {
    user: CurrentUser | null;
    loading: boolean;
    isAdmin: boolean;
    isSales: boolean;
    isManager: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(
    undefined
);

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({
    children,
}: AuthProviderProps) {
    const [user, setUser] = useState<CurrentUser | null>(null);

    const [loading, setLoading] = useState(true);

    useEffect(() => {

        async function loadCurrentUser() {
            try {

                const currentUser =
                    await getCurrentUser();

                setUser(currentUser);

            } catch (error) {
                console.error(
                    "Failed to load current user:",
                    error
                );

                setUser(null);
            } finally {
                setLoading(false);
            }
        }

        loadCurrentUser();
    }, []);



    const isAdmin = user?.role === ROLE.admin;
    const isSales = user?.role === ROLE.sales;
    const isManager = user?.role === ROLE.businessManager;

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAdmin,
                isSales,
                isManager,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}