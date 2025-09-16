"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { User } from '@/lib/types';
import { initialUsers } from '@/lib/data';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password?: string) => boolean;
  logout: () => void;
  users: { [key: string]: User };
  register: (name: string, email: string) => User;
  deleteUser: (userId: string) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState(initialUsers);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loggedInUserId = localStorage.getItem('loggedInUserId');
    if (loggedInUserId && users[loggedInUserId]) {
      setUser(users[loggedInUserId]);
    } else if (loggedInUserId) {
      // Clear invalid ID from storage
      localStorage.removeItem('loggedInUserId');
    }
    setIsLoading(false);
  }, [users]);

  const login = (email: string, password?: string) => {
    // In this mock, we only check the password if it's provided.
    // The main check is finding the user by email.
    if (password && password !== 'password') return false;
    
    const foundUser = Object.values(users).find((u) => u.email === email);
    if (foundUser) {
      localStorage.setItem('loggedInUserId', foundUser.id);
      setUser(foundUser);
      router.push('/dashboard');
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem('loggedInUserId');
    setUser(null);
    router.push('/login');
  };

  const register = (name: string, email: string) => {
    const newUserId = `user-${Object.keys(users).length + 1}`;
    const newUser: User = {
      id: newUserId,
      name,
      email,
      role: 'User',
    };
    setUsers(prev => ({ ...prev, [newUserId]: newUser }));
    return newUser;
  };

  const deleteUser = (userId: string) => {
    setUsers(prev => {
        const newUsers = { ...prev };
        delete newUsers[userId];
        return newUsers;
    });
  };
  
  const value = {
    user,
    isLoading,
    login,
    logout,
    users,
    register,
    deleteUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
