
'use server';

import { db } from '@/lib/firebase';
import { 
    Team, 
    EquipmentType, 
    Equipment, 
    BreakdownType, 
    Breakdown, 
    BreakdownStatus, 
    StatusUpdate,
    ActivityLog,
    User,
    UserRole
} from '@/lib/types';
import { 
    collection, 
    addDoc, 
    updateDoc, 
    doc, 
    serverTimestamp,
    runTransaction,
    arrayUnion,
    Timestamp,
    query,
    where,
    getDocs,
    getDoc
} from 'firebase/firestore';

const isTimestamp = (value: any): value is Timestamp => {
    return value && typeof value.toDate === 'function';
};

// --- Write Operations ---
export const addTeam = async (team: Omit<Team, 'id'>): Promise<Team> => {
    const docRef = await addDoc(collection(db, "teams"), team);
    return { id: docRef.id, ...team };
};

export const addEquipmentType = async (et: Omit<EquipmentType, 'id'>): Promise<EquipmentType> => {
    const docRef = await addDoc(collection(db, "equipmentTypes"), et);
    return { id: docRef.id, ...et };
};

export const addEquipment = async (eq: Omit<Equipment, 'id'>): Promise<Equipment> => {
    const docRef = await addDoc(collection(db, "equipments"), eq);
    return { id: docRef.id, ...eq };
};

export const updateEquipment = async (eq: Equipment): Promise<void> => {
    const { id, ...data } = eq;
    await updateDoc(doc(db, "equipments", id), data);
};

export const addBreakdownType = async (bt: Omit<BreakdownType, 'id'>): Promise<BreakdownType> => {
    const docRef = await addDoc(collection(db, "breakdownTypes"), bt);
    return { id: docRef.id, ...bt };
};

export const addBreakdown = async (bd: Omit<Breakdown, 'id' | 'reportedAt' | 'statusHistory' | 'activityLogs'> & { status: BreakdownStatus, reason?: string, initialLog?: string, teamId?: string }) => {
    const { status, reason, initialLog, ...rest } = bd;
    
    return await runTransaction(db, async (transaction) => {
        const newBreakdown: Omit<Breakdown, 'id'> = {
            ...rest,
            reportedAt: serverTimestamp(),
            statusHistory: [],
            activityLogs: [],
        };

        const newStatusUpdate: StatusUpdate = {
            id: `su-${Date.now()}`,
            timestamp: new Date(),
            status: status,
            updatedBy: bd.reportedBy,
            details: reason
        };
        
        if (initialLog) {
            const newLog: ActivityLog = {
                id: `al-${Date.now()}`,
                timestamp: new Date(),
                logText: initialLog,
                loggedBy: bd.reportedBy,
            };
            newBreakdown.activityLogs.push(newLog);
        }
        
        // This is a bit of a hack because serverTimestamp cannot be in an array
        // We create the doc, then immediately update it with the status.
        const breakdownRef = await addDoc(collection(db, "breakdowns"), newBreakdown);
        
        transaction.update(breakdownRef, {
            statusHistory: arrayUnion(newStatusUpdate)
        })
    });
};


export const updateBreakdown = async (breakdownId: string, newStatus: BreakdownStatus, updateDetails: string, teamId: string, newLogText: string, updatedBy: string) => {
    const breakdownRef = doc(db, 'breakdowns', breakdownId);

    await runTransaction(db, async (transaction) => {
        const breakdownDoc = await transaction.get(breakdownRef);
        if (!breakdownDoc.exists()) {
            throw "Document does not exist!";
        }

        const currentData = breakdownDoc.data() as Breakdown;
        const updates: { [key: string]: any } = {};
        
        let hasStatusChanged = true;
        if (currentData.statusHistory && currentData.statusHistory.length > 0) {
            const latestStatus = currentData.statusHistory.reduce((latest, current) => {
                const latestTime = isTimestamp(latest.timestamp) ? latest.timestamp.toMillis() : new Date(latest.timestamp as any).getTime();
                const currentTime = isTimestamp(current.timestamp) ? current.timestamp.toMillis() : new Date(current.timestamp as any).getTime();
                return currentTime > latestTime ? current : latest;
            });
            hasStatusChanged = latestStatus.status !== newStatus;
        }

        if (hasStatusChanged || updateDetails) {
             const newHistoryEntry: StatusUpdate = {
                id: `su-${Date.now()}`,
                timestamp: new Date(),
                status: newStatus,
                details: updateDetails,
                updatedBy: updatedBy,
            };
            updates.statusHistory = arrayUnion(newHistoryEntry);
        }
        
        if (teamId && currentData.teamId !== teamId) {
            updates.teamId = teamId;
        }

        if (newLogText) {
            const newLogEntry: ActivityLog = {
                id: `al-${Date.now()}`,
                timestamp: new Date(),
                logText: newLogText,
                loggedBy: updatedBy,
            };
            updates.activityLogs = arrayUnion(newLogEntry);
        }

        if (Object.keys(updates).length > 0) {
            transaction.update(breakdownRef, updates);
        }
    });
};

export const registerUser = async (name: string, email: string, role: UserRole = 'User'): Promise<{ success: boolean; user: User | null; error?: string }> => {
    try {
        // This check runs on the server and has elevated privileges
        const q = query(collection(db, "users"), where("email", "==", email));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            const existingUser = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } as User;
            return { success: true, user: existingUser };
        }

        const newUser: Omit<User, 'id'> = {
            name,
            email,
            role,
        };
        const docRef = await addDoc(collection(db, "users"), newUser);
        return { success: true, user: { id: docRef.id, ...newUser }};
    } catch (error) {
        console.error("Error registering user:", error);
        return { success: false, user: null, error: 'An unexpected error occurred during registration.'};
    }
}

export const updateUserRole = async (userId: string, newRole: UserRole): Promise<void> => {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { role: newRole });
};

export const findUserByRole = async (role: UserRole): Promise<User | null> => {
    const targetEmail = role === 'Admin' ? 'admin@washery.watch' : 'user@washery.watch';
    const q = query(collection(db, "users"), where("email", "==", targetEmail));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return { id: doc.id, ...doc.data() } as User;
    }
    return null;
}

export const findUserById = async (userId: string): Promise<User | null> => {
    const userDocRef = doc(db, 'users', userId);
    const userDocSnapshot = await getDoc(userDocRef);
    if (userDocSnapshot.exists()) {
        return { id: userDocSnapshot.id, ...userDocSnapshot.data() } as User;
    }
    return null;
}

    