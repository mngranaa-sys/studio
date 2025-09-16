"use client";

import React, { createContext, useContext, useState } from 'react';
import { 
  Sidebar, 
  SidebarProvider, 
  SidebarHeader, 
  SidebarContent, 
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { LayoutDashboard, Wrench, Settings, Plus, HardHat } from 'lucide-react';
import { usePathname } from 'next/navigation';
import UserNav from './user-nav';
import { UserRole } from '@/lib/types';
import { Button } from './ui/button';
import { ReportBreakdownDialog } from './report-breakdown-dialog';

type AppContextType = {
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
};

const AppContext = createContext<AppContextType | null>(null);
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [userRole, setUserRole] = useState<UserRole>('Admin');
  const [isReportDialogOpen, setReportDialogOpen] = useState(false);

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/equipment', label: 'Equipment', icon: Wrench, adminOnly: true },
    { href: '/settings', label: 'Settings', icon: Settings, adminOnly: true },
  ];

  return (
    <AppContext.Provider value={{ userRole, setUserRole }}>
      <SidebarProvider>
        <div className="flex h-screen bg-background">
          <Sidebar>
            <SidebarHeader className="p-4">
              <Link href="/dashboard" className="flex items-center gap-2">
                <HardHat className="w-8 h-8 text-primary" />
                <h1 className="text-xl font-headline font-bold">MCWMaintTrack</h1>
              </Link>
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>
                {navItems.map((item) => {
                  if (item.adminOnly && userRole !== 'Admin') return null;
                  return (
                    <SidebarMenuItem key={item.href}>
                      <Link href={item.href} legacyBehavior passHref>
                        <SidebarMenuButton 
                          isActive={pathname.startsWith(item.href)}
                          tooltip={item.label}
                        >
                          <item.icon className="w-5 h-5" />
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarContent>
            <SidebarFooter className="p-4">
              {/* Footer content can go here */}
            </SidebarFooter>
          </Sidebar>
          <main className="flex-1 flex flex-col overflow-hidden">
            <header className="flex items-center justify-end h-16 shrink-0 px-6 border-b">
                <div className='flex items-center gap-4'>
                    <Button onClick={() => setReportDialogOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Report Breakdown
                    </Button>
                    <UserNav />
                </div>
            </header>
            <div className="flex-1 overflow-y-auto p-6">
              {children}
            </div>
          </main>
        </div>
        <ReportBreakdownDialog open={isReportDialogOpen} onOpenChange={setReportDialogOpen} />
      </SidebarProvider>
    </AppContext.Provider>
  );
}
