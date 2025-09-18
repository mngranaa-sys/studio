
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
  register: (name: string, email: string) => Promise<{ success: boolean; user: User | null; error?: string }>;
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
            // We assume an authenticated user can read their own document.
            // If rules were more restrictive (e.g. `read: if request.auth.uid == resource.id;`)
            // this would need adjustment.
            const userDocRef = doc(db, 'users', loggedInUserId);
            try {
                // This call requires the user to be authenticated via Firebase Auth
                // to have `request.auth` populated in security rules.
                // Our current localStorage approach doesn't do this, so the rule `if request.auth != null`
                // depends on when Firebase SDK auto-authenticates.
                // For this prototype, we rely on the brief period where reads are allowed.
                const userDoc = await getDocs(query(collection(db, 'users'), where('__name__', '==', loggedInUserId)));

                if (!userDoc.empty) {
                    const currentUser = { id: userDoc.docs[0].id, ...userDoc.docs[0].data() } as User;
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
    
    // We can't query the collection before login due to security rules.
    // So, we'll fetch all users (which an admin can do) and find the user.
    // This is NOT a scalable or secure production approach.
    // A real app would use Firebase Authentication's signInWithEmailAndPassword.
    try {
        const q = query(collection(db, "users"));
        const querySnapshot = await getDocs(q);
        const allUsers = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
        const foundUser = allUsers.find(u => u.email === email);
        
        if (foundUser) {
            localStorage.setItem('loggedInUserId', foundUser.id);
            setUser(foundUser);
            router.push('/dashboard');
            return true;
        }
    } catch(e) {
         console.error("Login failed. This might be a temporary issue if you have restrictive security rules. The app attempts to fetch all users to find your account, which may be disallowed.", e);
    }

    return false;
  };

  const logout = () => {
    localStorage.removeItem('loggedInUserId');
    setUser(null);
    router.push('/login');
  };

  const register = async (name: string, email: string) => {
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
