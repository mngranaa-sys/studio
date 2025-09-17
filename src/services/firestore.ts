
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
    ActivityLog
} from '@/lib/types';
import { 
    collection, 
    getDocs, 
    addDoc, 
    updateDoc, 
    doc, 
    serverTimestamp,
    query,
    onSnapshot,
    Timestamp,
    runTransaction,
    arrayUnion
} from 'firebase/firestore';


// Type guards to check for Timestamps
const isTimestamp = (value: any): value is Timestamp => {
  return value && typeof value.toDate === 'function';
};

// Generic function to convert Firestore Timestamps to JS Dates in nested objects
const convertTimestamps = <T extends object>(obj: T): T => {
    if (!obj) return obj;

    const newObj: any = { ...obj };

    for (const key in newObj) {
        if (Object.prototype.hasOwnProperty.call(newObj, key)) {
            const value = newObj[key];
            if (isTimestamp(value)) {
                newObj[key] = value.toDate();
            } else if (Array.isArray(value)) {
                 newObj[key] = value.map(item => typeof item === 'object' ? convertTimestamps(item) : item);
            } else if (typeof value === 'object' && value !== null) {
                newObj[key] = convertTimestamps(value);
            }
        }
    }
    return newObj as T;
};


// Generic function to fetch a collection and convert documents
const getCollection = async <T>(collectionName: string): Promise<T[]> => {
    const q = query(collection(db, collectionName));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
        const data = doc.data();
        const convertedData = convertTimestamps(data);
        return { id: doc.id, ...convertedData } as T;
    });
};

// --- Read Operations ---
export const getTeams = () => getCollection<Team>('teams');
export const getEquipmentTypes = () => getCollection<EquipmentType>('equipmentTypes');
export const getEquipments = () => getCollection<Equipment>('equipments');
export const getBreakdownTypes = () => getCollection<BreakdownType>('breakdownTypes');
export const getBreakdowns = () => getCollection<Breakdown>('breakdowns');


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

export const addBreakdown = async (bd: Omit<Breakdown, 'id' | 'reportedAt' | 'statusHistory' | 'activityLogs'> & { status: BreakdownStatus }) => {
    const newBreakdown = {
        ...bd,
        reportedAt: serverTimestamp(),
        statusHistory: [{
            id: `su-${Date.now()}`,
            timestamp: serverTimestamp(),
            status: bd.status,
            updatedBy: bd.reportedBy,
        }],
        activityLogs: [],
    };
    await addDoc(collection(db, "breakdowns"), newBreakdown);
};


export const updateBreakdown = async (breakdown: Breakdown, newStatus: BreakdownStatus, updateDetails: string, teamId: string, newLogText: string, updatedBy: string) => {
    const breakdownRef = doc(db, 'breakdowns', breakdown.id);

    await runTransaction(db, async (transaction) => {
        const breakdownDoc = await transaction.get(breakdownRef);
        if (!breakdownDoc.exists()) {
            throw "Document does not exist!";
        }

        const currentData = breakdownDoc.data() as Breakdown;
        const updates: Partial<Breakdown> & { statusHistory?: any, activityLogs?: any } = {};
        
        let hasStatusChanged = true;
        if (currentData.statusHistory && currentData.statusHistory.length > 0) {
            const latestStatus = currentData.statusHistory.reduce((latest, current) => {
                const latestTime = isTimestamp(latest.timestamp) ? latest.timestamp.toMillis() : new Date(latest.timestamp).getTime();
                const currentTime = isTimestamp(current.timestamp) ? current.timestamp.toMillis() : new Date(current.timestamp).getTime();
                return currentTime > latestTime ? current : latest;
            });
            hasStatusChanged = latestStatus.status !== newStatus;
        }

        const newHistoryEntry: Omit<StatusUpdate, 'id'> = {
            timestamp: serverTimestamp() as Timestamp,
            status: newStatus,
            details: updateDetails,
            updatedBy: updatedBy,
        };

        if (hasStatusChanged || updateDetails) {
            updates.statusHistory = arrayUnion({ id: `su-${Date.now()}`, ...newHistoryEntry });
        }
        
        if (teamId && currentData.teamId !== teamId) {
            updates.teamId = teamId;
        }

        if (newLogText) {
            const newLogEntry: Omit<ActivityLog, 'id'> = {
                timestamp: serverTimestamp() as Timestamp,
                logText: newLogText,
                loggedBy: updatedBy,
            };
            updates.activityLogs = arrayUnion({ id: `al-${Date.now()}`, ...newLogEntry });
        }

        transaction.update(breakdownRef, updates);
    });
};


// --- Real-time listener ---
type AllData = {
    teams: Team[];
    equipmentTypes: EquipmentType[];
    equipments: Equipment[];
    breakdownTypes: BreakdownType[];
    breakdowns: Breakdown[];
}
type SnapshotCallback = (data: AllData) => void;
type ErrorCallback = (error: Error) => void;

export const onDataSnapshot = (onData: SnapshotCallback, onError: ErrorCallback): (() => void) => {
    const collectionsToWatch = ['teams', 'equipmentTypes', 'equipments', 'breakdownTypes', 'breakdowns'];
    const unsubscribes = collectionsToWatch.map(collectionName => {
        const q = query(collection(db, collectionName));
        return onSnapshot(q, async () => {
            try {
                const [teams, equipmentTypes, equipments, breakdownTypes, breakdowns] = await Promise.all([
                    getTeams(),
                    getEquipmentTypes(),
                    getEquipments(),
                    getBreakdownTypes(),
                    getBreakdowns(),
                ]);
                onData({ teams, equipmentTypes, equipments, breakdownTypes, breakdowns });
            } catch (error) {
                onError(error as Error);
            }
        }, (error) => {
            console.error(`Error on snapshot for ${collectionName}:`, error);
            onError(error);
        });
    });

    // Return a function that unsubscribes from all listeners
    return () => unsubscribes.forEach(unsub => unsub());
};
