"use client";

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { User } from '@/lib/types';
import { initialUsers } from '@/lib/data';

interface AuthContextType {
  user: User | null;
  logout: () => void;
  users: { [key: string]: User };
  registerUser: (name: string, email: string) => User;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const PUBLIC_ROUTES = ['/login', '/register'];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState(initialUsers);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const loggedInUserId = localStorage.getItem('loggedInUserId');
    if (loggedInUserId && users[loggedInUserId]) {
      setUser(users[loggedInUserId]);
    } else {
      if (loggedInUserId) {
        // If there's an invalid ID, clear it.
        localStorage.removeItem('loggedInUserId');
      }
      if (!PUBLIC_ROUTES.includes(pathname)) {
        router.push('/login');
      }
    }
  }, [router, pathname, users]);

  const logout = () => {
    localStorage.removeItem('loggedInUserId');
    setUser(null);
    router.push('/login');
  };

  const registerUser = (name: string, email: string) => {
    const newUserId = `user-${Object.keys(users).length + 1}`;
    const newUser: User = {
      id: newUserId,
      name,
      email,
      role: 'User',
    };
    setUsers(prev => ({...prev, [newUserId]: newUser}));
    return newUser;
  };
  
  const handleLogin = (email: string) => {
      const foundUser = Object.values(users).find((u) => u.email === email);
      if (foundUser) {
          localStorage.setItem('loggedInUserId', foundUser.id);
          setUser(foundUser);
          router.push('/dashboard');
          return true;
      }
      return false;
  }

  // If we are on a public page, we don't want to render the app layout
  if (PUBLIC_ROUTES.includes(pathname)) {
    // A bit of a hack to pass login/register functions to the public pages
    const props = {
        login: handleLogin,
        register: registerUser,
        users,
    };
    const childrenWithProps = React.Children.map(children, child => {
        if (React.isValidElement(child)) {
            return React.cloneElement(child, { ...props } as any);
        }
        return child;
    });

    return <>{childrenWithProps}</>;
  }
  
  // If the user is not yet loaded, show a loading state
  if (!user) {
    return <div className="flex h-screen items-center justify-center">Authenticating...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, users, logout, registerUser }}>
      {children}
    </AuthContext.Provider>
  );
}
