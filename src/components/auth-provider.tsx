
"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { User } from '@/lib/types';
import { onSnapshot, collection, query, doc, deleteDoc, getDoc, getDocs, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { registerUser as registerUserAction } from '@/services/actions';
import { initialUsers } from '@/lib/data';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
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

  // Effect for fetching all users, only runs when a user is logged in
  useEffect(() => {
    if (!user) {
        setUsers([]); // Clear users when logged out
        return;
    }

    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const usersData: User[] = [];
        querySnapshot.forEach((doc) => {
            usersData.push({ id: doc.id, ...doc.data() } as User);
        });
        setUsers(usersData);
        
        // Seed initial users if collection is empty
        if (usersData.length === 0 && user?.role === 'Admin') {
          Object.values(initialUsers).forEach(async (userToSeed) => {
            await registerUserAction(userToSeed.name, userToSeed.email, userToSeed.role);
          });
        }
    }, (error) => {
        console.error("Error fetching users collection:", error);
        setUsers([]);
    });

    return () => unsubscribe();
  }, [user]);

  // Effect for checking logged in state from local storage and auto-logging in
  useEffect(() => {
    const loggedInUserId = localStorage.getItem('loggedInUserId');
    if (loggedInUserId) {
        const fetchUser = async () => {
            const userDocRef = doc(db, 'users', loggedInUserId);
            try {
                const userDocSnapshot = await getDoc(userDocRef);

                if (userDocSnapshot.exists()) {
                    const currentUser = { id: userDocSnapshot.id, ...userDocSnapshot.data() } as User;
                    setUser(currentUser);
                } else {
                    localStorage.removeItem('loggedInUserId');
                    await autoLoginAdmin();
                }
            } catch (e) {
                console.error("Failed to fetch logged in user:", e);
                localStorage.removeItem('loggedInUserId');
                await autoLoginAdmin();
            } finally {
                setIsLoading(false);
            }
        }
        fetchUser();
    } else {
        autoLoginAdmin().finally(() => setIsLoading(false));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const autoLoginAdmin = async () => {
    try {
        const adminEmail = 'admin@washery.watch';
        const q = query(collection(db, "users"), where("email", "==", adminEmail));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
            const foundUser = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } as User;
            localStorage.setItem('loggedInUserId', foundUser.id);
            setUser(foundUser);
            return true;
        } else {
          // If admin doesn't exist, create it.
          const adminData = initialUsers['1'];
          const result = await registerUserAction(adminData.name, adminData.email, adminData.role);
          if (result.success && result.user) {
            localStorage.setItem('loggedInUserId', result.user.id);
            setUser(result.user);
            return true;
          }
        }
    } catch(e) {
         console.error("Auto-login failed:", e);
    }
    return false;
  }

  const logout = () => {
    localStorage.removeItem('loggedInUserId');
    setUser(null);
    router.push('/');
  };

  const deleteUser = async (userId: string) => {
    await deleteDoc(doc(db, "users", userId));
  };
  
  const value = {
    user,
    isLoading,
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
