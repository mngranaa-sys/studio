
"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { User, UserRole } from '@/lib/types';
import { onSnapshot, collection, query, doc, deleteDoc, getDoc, getDocs, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { registerUser as registerUserAction } from '@/services/actions';
import { initialUsers } from '@/lib/data';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (role: UserRole) => Promise<boolean>;
  logout: () => void;
  deleteUser: (userId: string) => Promise<void>;
  users: User[];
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
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const usersData: User[] = [];
        querySnapshot.forEach((doc) => {
            usersData.push({ id: doc.id, ...doc.data() } as User);
        });
        setUsers(usersData);
        
        if (usersData.length === 0) {
          Object.values(initialUsers).forEach(async (userToSeed) => {
            await registerUserAction(userToSeed.name, userToSeed.email, userToSeed.role);
          });
        }
    }, (error) => {
        console.error("Error fetching users collection:", error);
        setUsers([]);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const loggedInUserId = localStorage.getItem('loggedInUserId');
    if (loggedInUserId) {
        const fetchUser = async () => {
            try {
                const userDocRef = doc(db, 'users', loggedInUserId);
                const userDocSnapshot = await getDoc(userDocRef);
                if (userDocSnapshot.exists()) {
                    setUser({ id: userDocSnapshot.id, ...userDocSnapshot.data() } as User);
                } else {
                    localStorage.removeItem('loggedInUserId');
                }
            } catch (e) {
                console.error("Failed to fetch logged in user:", e);
                localStorage.removeItem('loggedInUserId');
            } finally {
                setIsLoading(false);
            }
        }
        fetchUser();
    } else {
        setIsLoading(false);
    }
  }, []);

  const login = async (role: UserRole): Promise<boolean> => {
    setIsLoading(true);
    try {
      const targetEmail = role === 'Admin' ? 'admin@washery.watch' : 'user@washery.watch';
      const q = query(collection(db, "users"), where("email", "==", targetEmail));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const foundUser = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } as User;
        localStorage.setItem('loggedInUserId', foundUser.id);
        setUser(foundUser);
        router.push('/dashboard');
        return true;
      } else {
        // If user doesn't exist, create it.
        const userToSeed = Object.values(initialUsers).find(u => u.email === targetEmail);
        if (userToSeed) {
          const result = await registerUserAction(userToSeed.name, userToSeed.email, userToSeed.role);
          if (result.success && result.user) {
            localStorage.setItem('loggedInUserId', result.user.id);
            setUser(result.user);
            router.push('/dashboard');
            return true;
          }
        }
      }
    } catch (e) {
      console.error("Login failed:", e);
    } finally {
      setIsLoading(false);
    }
    return false;
  }

  const logout = () => {
    localStorage.removeItem('loggedInUserId');
    setUser(null);
    router.push('/login');
  };

  const deleteUser = async (userId: string) => {
    await deleteDoc(doc(db, "users", userId));
  };
  
  const value = {
    user,
    isLoading,
    login,
    logout,
    users,
    deleteUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
