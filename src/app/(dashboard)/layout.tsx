"use client"

import { SidebarProvider } from "@/components/ui/sidebar";
import { DashboardSideBar } from "@/modules/dashboard/ui/components/dashboard-sidebar";
import { DashboardNavbar } from "@/modules/dashboard/ui/components/dashboard-navbar";


interface Props {
    children: React.ReactNode;
}

const Layout = ({ children }: Props) => {
    return ( 
        <SidebarProvider>
            <DashboardSideBar />
            <main className="flex flex-col h-svh min-h-0 w-0 flex-1 bg-muted overflow-hidden">
                <DashboardNavbar />
                <div className="flex-1 overflow-y-auto">
                    {children}
                </div>
            </main>
        </SidebarProvider>
     );
}

export default Layout;
