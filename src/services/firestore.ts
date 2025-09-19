
import { db } from '@/lib/firebase';
import { 
    Team, 
    EquipmentType, 
    Equipment, 
    BreakdownType, 
    Breakdown, 
    Timestamp,
    Section,
} from '@/lib/types';
import { 
    collection, 
    getDocs, 
    query,
    onSnapshot,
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
export const getSections = () => getCollection<Section>('sections');
export const getEquipmentTypes = () => getCollection<EquipmentType>('equipmentTypes');
export const getEquipments = () => getCollection<Equipment>('equipments');
export const getBreakdownTypes = () => getCollection<BreakdownType>('breakdownTypes');
export const getBreakdowns = () => getCollection<Breakdown>('breakdowns');


// --- Real-time listener ---
type AllData = {
    teams: Team[];
    sections: Section[];
    equipmentTypes: EquipmentType[];
    equipments: Equipment[];
    breakdownTypes: BreakdownType[];
    breakdowns: Breakdown[];
}
type SnapshotCallback = (data: AllData) => void;
type ErrorCallback = (error: Error) => void;

export const onDataSnapshot = (onData: SnapshotCallback, onError: ErrorCallback): (() => void) => {
    const collectionsToWatch = ['teams', 'sections', 'equipmentTypes', 'equipments', 'breakdownTypes', 'breakdowns'];
    const unsubscribes = collectionsToWatch.map(collectionName => {
        const q = query(collection(db, collectionName));
        return onSnapshot(q, async () => {
            try {
                const [teams, sections, equipmentTypes, equipments, breakdownTypes, breakdowns] = await Promise.all([
                    getTeams(),
                    getSections(),
                    getEquipmentTypes(),
                    getEquipments(),
                    getBreakdownTypes(),
                    getBreakdowns(),
                ]);
                onData({ teams, sections, equipmentTypes, equipments, breakdownTypes, breakdowns });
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
