
"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { User } from '@/lib/types';
import { initialUsers } from '@/lib/data';
import { onSnapshot, collection, query, where, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { registerUser as registerUserAction } from '@/services/actions';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  register: (name: string, email: string) => Promise<User | null>;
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
        // This might happen due to security rules. We'll clear the users list.
        setUsers([]);
    });

    return () => unsubscribe();
  }, [user]);

  // Effect for checking logged in state from local storage
  useEffect(() => {
    const loggedInUserId = localStorage.getItem('loggedInUserId');
    if (loggedInUserId) {
        const fetchUser = async () => {
            const q = query(collection(db, 'users'), where('__name__', '==', loggedInUserId));
            try {
                const querySnapshot = await getDocs(q);
                if (!querySnapshot.empty) {
                    const userDoc = querySnapshot.docs[0];
                    const currentUser = { id: userDoc.id, ...userDoc.data() } as User;
                    setUser(currentUser);
                } else {
                    // User not found in DB, clear local storage
                    localStorage.removeItem('loggedInUserId');
                }
            } catch (e) {
                console.error("Failed to fetch logged in user:", e);
                // Likely a permissions issue, log them out.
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


  const login = async (email: string, password?: string) => {
    if (password && password !== 'password') return false;
    
    const q = query(collection(db, "users"), where("email", "==", email));
    
    try {
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            const userDoc = querySnapshot.docs[0];
            const foundUser = { id: userDoc.id, ...userDoc.data() } as User;
            localStorage.setItem('loggedInUserId', foundUser.id);
            setUser(foundUser);
            router.push('/dashboard');
            return true;
        }
    } catch(e) {
         console.error("Login failed, possibly due to permissions on users collection for unauthenticated users.");
    }

    return false;
  };

  const logout = () => {
    localStorage.removeItem('loggedInUserId');
    setUser(null);
    router.push('/login');
  };

  const register = async (name: string, email: string): Promise<User | null> => {
     try {
        // Check if user exists first. This might fail if rules don't allow unauthenticated reads.
        const q = query(collection(db, "users"), where("email", "==", email));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            console.error("User already exists");
            return null;
        }
    } catch(e) {
        console.warn("Could not check if user exists. Proceeding with registration. This might fail if user exists.");
    }
    return await registerUserAction(name, email);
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
    register,
    deleteUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
