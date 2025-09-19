
"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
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
import { LayoutDashboard, Wrench, Settings, Plus, FileText, Users } from 'lucide-react';
import { usePathname } from 'next/navigation';
import UserNav from './user-nav';
import { User, UserRole } from '@/lib/types';
import { Button } from './ui/button';
import { useAuth } from './auth-provider';
import { CoalIndiaLogo } from './coal-india-logo';

type AppContextType = {
  user: User | null;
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
  const { user } = useAuth();
  
  const userRole = user?.role;

  const navItems = [
    { href: '/dashboard', label: 'Equipment Status', icon: LayoutDashboard },
    { href: '/equipment', label: 'Equipment', icon: Wrench },
    { href: '/manpower-report', label: 'Manpower Report', icon: Users },
    { href: '/report-breakdown', label: 'Report Breakdown', icon: FileText },
    { href: '/settings', label: 'Settings', icon: Settings, adminOnly: true },
  ];
  
  if (!user) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>
  }

  return (
    <AppContext.Provider value={{ user }}>
      <SidebarProvider>
        <div className="flex h-screen bg-background">
          <Sidebar>
            <SidebarHeader className="p-4">
              <Link href="/dashboard" className="flex items-center gap-2">
                <CoalIndiaLogo className="w-8 h-8 text-primary" />
                <h1 className="text-xl font-headline font-bold">MCWMaintTrack</h1>
              </Link>
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>
                {navItems.map((item) => {
                  if (item.adminOnly && userRole !== 'Admin') return null;
                  return (
                    <SidebarMenuItem key={item.href}>
                      <Link href={item.href}>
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
                    <Button asChild>
                      <Link href="/report-breakdown">
                        <Plus className="mr-2 h-4 w-4" />
                        Report Breakdown
                      </Link>
                    </Button>
                    <UserNav />
                </div>
            </header>
            <div className="flex-1 overflow-y-auto p-6 relative">
              {children}
            </div>
            <footer className="shrink-0 px-6 py-2 text-center text-xs text-muted-foreground border-t">
                Created by: M N G RANA, Manager(CP)
            </footer>
          </main>
        </div>
      </SidebarProvider>
    </AppContext.Provider>
  );
}
