"use client";

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { User } from '@/lib/types';
import { users } from '@/lib/data';

interface AuthContextType {
  user: User | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const loggedInUserId = localStorage.getItem('loggedInUserId');
    if (loggedInUserId && users[loggedInUserId]) {
      setUser(users[loggedInUserId]);
    } else {
      if (pathname !== '/login') {
        router.push('/login');
      }
    }
  }, [router, pathname]);

  const logout = () => {
    localStorage.removeItem('loggedInUserId');
    setUser(null);
    router.push('/login');
  };
  
  // If we are on the login page, we don't want to render the app layout
  if (pathname === '/login') {
    return <>{children}</>;
  }
  
  // If the user is not yet loaded, show a loading state
  if (!user) {
    return <div className="flex h-screen items-center justify-center">Authenticating...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
