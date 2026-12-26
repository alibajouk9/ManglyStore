import { SidebarProvider, SidebarTrigger } from "../../components/ui/sidebar";
import AppSidebar from "../../components/layout/AppSidebar";
import { AuthProvider } from "@/context/AuthContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <SidebarProvider>
        <AppSidebar />

        <main className="flex min-h-screen flex-1 flex-col">
          <header className="flex h-16 items-center border-b px-4">
            <SidebarTrigger />
          </header>

          <div className="flex-1 p-6">
            {children}
          </div>
        </main>
      </SidebarProvider>
    </AuthProvider>
  );
}