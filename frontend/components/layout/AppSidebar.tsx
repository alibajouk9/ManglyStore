"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    ShoppingCart,
    Users,
    Package,
    BarChart3,
    Settings,
    LogOut,
    ClipboardList,
    Tags,
    Boxes,
} from "lucide-react";

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "../ui/sidebar";

import { logout } from "@/services/auth.service";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ROLE } from "@/types/roles";
import { useEffect } from "react";



const mainNavigation = [
    {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        roles: [ROLE.admin, ROLE.sales, ROLE.businessManager],
    },
    {
        title: "Orders",
        href: "/orders",
        icon: ShoppingCart,
        roles: [ROLE.admin, ROLE.sales],
    },
    {
        title: "Customers",
        href: "/customers",
        icon: Users,
        roles: [ROLE.admin, ROLE.sales],
    },
    {
        title: "Products",
        href: "/products",
        icon: Package,
        roles: [ROLE.admin, ROLE.sales],
    },
    {
        title: "Inventory",
        href: "/inventory",
        icon: Boxes,
        roles: [ROLE.admin, ROLE.sales],
    },
    {
        title: "Categories",
        href: "/categories",
        icon: Tags,
        roles: [ROLE.admin, ROLE.sales],
    },
];

const managementNavigation = [
    {
        title: "Reports",
        href: "/reports",
        icon: BarChart3,
        roles: [ROLE.admin],
    },
    {
        title: "Users",
        href: "/users",
        icon: Users,
        roles: [ROLE.admin],
    },
    {
        title: "Organizations",
        href: "/business",
        icon: Users,
        roles: [ROLE.businessManager],
    },
];

export default function AppSidebar() {
    const router = useRouter();
    const pathname = usePathname();
    const { isMobile, setOpenMobile } = useSidebar();
    const {
        user,
        loading,
        isAdmin,
        isManager,
        isSales,
    } = useAuth();

    const handleLogout = async () => {
        await logout();
        router.push("/login");
    };

    useEffect(() => {
        if (isMobile) setOpenMobile(false);
    }, [pathname, isMobile, setOpenMobile]);

    return (
        <Sidebar collapsible="icon">

            {/* Header */}
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" render={<Link href="/dashboard" />}>
                            <div className="flex aspect-square size-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg">
                                <ClipboardList className="size-6" />
                            </div>

                            <div className="grid flex-1 text-left leading-tight">
                                <span className="truncate font-bold text-base">
                                    OrderFlow
                                </span>

                                <span className="truncate text-sm text-muted-foreground">
                                    Business Management
                                </span>
                            </div>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            {/* Navigation */}
            <SidebarContent>

                {/* Main */}
                <SidebarGroup>
                    <SidebarGroupLabel className="text-sm font-semibold text-foreground">
                        Main
                    </SidebarGroupLabel>

                    <SidebarGroupContent>
                        <SidebarMenu>
                            {!loading &&
                                mainNavigation
                                    .filter((item) =>
                                        user?.role
                                            ? item.roles.includes(user.role)
                                            : false
                                    )
                                    .map((item) => {
                                        const Icon = item.icon;

                                        const isActive =
                                            pathname === item.href ||
                                            pathname.startsWith(`${item.href}/`);

                                        return (
                                            <SidebarMenuItem key={item.href}>
                                                <SidebarMenuButton
                                                    isActive={isActive}
                                                    tooltip={item.title}
                                                    render={<Link href={item.href} />}
                                                    className="text-base font-medium py-2"
                                                >
                                                    <Icon className="size-5" />
                                                    <span>{item.title}</span>
                                                </SidebarMenuButton>
                                            </SidebarMenuItem>
                                        );
                                    })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>


                {/* Management */}

                <SidebarGroup>
                    {!loading && (isAdmin || isManager) && (
                        <SidebarGroupLabel className="text-sm font-semibold text-foreground">
                            Management
                        </SidebarGroupLabel>
                    )}
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {!loading &&
                                managementNavigation
                                    .filter((item) =>
                                        user?.role
                                            ? item.roles.includes(user.role)
                                            : false
                                    )
                                    .map((item) => {
                                        const Icon = item.icon;

                                        const isActive =
                                            pathname === item.href ||
                                            pathname.startsWith(`${item.href}/`);

                                        return (
                                            <SidebarMenuItem key={item.href}>
                                                <SidebarMenuButton
                                                    isActive={isActive}
                                                    tooltip={item.title}
                                                    render={<Link href={item.href} />}
                                                    className="text-base font-medium py-2"
                                                >
                                                    <Icon className="size-5" />
                                                    <span>{item.title}</span>
                                                </SidebarMenuButton>
                                            </SidebarMenuItem>
                                        );
                                    })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            {/* Footer */}
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Logout" onClick={handleLogout} className="text-base font-medium py-2 text-red-600 hover:text-red-700 hover:bg-red-50">
                            <LogOut className="size-5" />
                            <span>Logout</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>

        </Sidebar>
    );
}