"use client";

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { 
    initialTeams, 
    initialEquipmentTypes, 
    initialEquipments, 
    initialBreakdownTypes, 
    initialBreakdowns 
} from '@/lib/data';
import { 
    User, 
    Team, 
    EquipmentType, 
    Equipment, 
    BreakdownType, 
    Breakdown, 
    BreakdownStatus, 
    StatusUpdate,
    ActivityLog
} from '@/lib/types';
import { useAuth } from './auth-provider';

// Helper to get data from localStorage
const getInitialState = <T,>(key: string, initialData: T): T => {
    if (typeof window === 'undefined') return initialData;
    try {
        const item = window.localStorage.getItem(key);
        if (item) {
             const parsed = JSON.parse(item);
             // Date objects are not preserved in JSON, so we need to revive them
             if (key === 'breakdowns') {
                return parsed.map((bd: any) => ({
                    ...bd,
                    reportedAt: new Date(bd.reportedAt),
                    statusHistory: bd.statusHistory.map((sh: any) => ({
                        ...sh,
                        timestamp: new Date(sh.timestamp)
                    })),
                    activityLogs: bd.activityLogs.map((al: any) => ({
                        ...al,
                        timestamp: new Date(al.timestamp)
                    })),
                })) as T;
             }
             return parsed;
        }
    } catch (error) {
        console.error(`Error reading from localStorage for key "${key}":`, error);
    }
    return initialData;
};


interface DataContextType {
    teams: Team[];
    equipmentTypes: EquipmentType[];
    equipments: Equipment[];
    breakdownTypes: BreakdownType[];
    breakdowns: Breakdown[];
    addEquipment: (equipment: Omit<Equipment, 'id'>) => void;
    updateEquipment: (equipment: Equipment) => void;
    addEquipmentType: (equipmentType: Omit<EquipmentType, 'id'>) => EquipmentType;
    addBreakdown: (breakdown: Omit<Breakdown, 'id' | 'reportedAt' | 'statusHistory' | 'activityLogs'> & { status: BreakdownStatus }) => void;
    addBreakdownType: (breakdownType: Omit<BreakdownType, 'id'>) => BreakdownType;
    addTeam: (team: Omit<Team, 'id'>) => Team;
    updateBreakdown: (breakdown: Breakdown, newStatus: BreakdownStatus, updateDetails: string, teamId: string, newLogText: string, updatedBy: string) => void;
}

const DataContext = createContext<DataContextType | null>(null);

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
};

export function DataProvider({ children }: { children: ReactNode }) {
    const { users } = useAuth();
    
    const [teams, setTeams] = useState<Team[]>(() => getInitialState('teams', initialTeams));
    const [equipmentTypes, setEquipmentTypes] = useState<EquipmentType[]>(() => getInitialState('equipmentTypes', initialEquipmentTypes));
    const [equipments, setEquipments] = useState<Equipment[]>(() => getInitialState('equipments', initialEquipments));
    const [breakdownTypes, setBreakdownTypes] = useState<BreakdownType[]>(() => getInitialState('breakdownTypes', initialBreakdownTypes));
    const [breakdowns, setBreakdowns] = useState<Breakdown[]>(() => getInitialState('breakdowns', initialBreakdowns));

    // Effects to persist state to localStorage
    useEffect(() => { localStorage.setItem('teams', JSON.stringify(teams)) }, [teams]);
    useEffect(() => { localStorage.setItem('equipmentTypes', JSON.stringify(equipmentTypes)) }, [equipmentTypes]);
    useEffect(() => { localStorage.setItem('equipments', JSON.stringify(equipments)) }, [equipments]);
    useEffect(() => { localStorage.setItem('breakdownTypes', JSON.stringify(breakdownTypes)) }, [breakdownTypes]);
    useEffect(() => { localStorage.setItem('breakdowns', JSON.stringify(breakdowns)) }, [breakdowns]);

    const addEquipment = (equipment: Omit<Equipment, 'id'>) => {
        setEquipments(prev => [...prev, { ...equipment, id: `eq-${Date.now()}` }]);
    };

    const updateEquipment = (updatedEquipment: Equipment) => {
        setEquipments(prev => prev.map(eq => eq.id === updatedEquipment.id ? updatedEquipment : eq));
    };

    const addEquipmentType = (equipmentType: Omit<EquipmentType, 'id'>): EquipmentType => {
        const newType = { ...equipmentType, id: `et-${Date.now()}` };
        setEquipmentTypes(prev => [...prev, newType]);
        return newType;
    };
    
    const addBreakdown = (breakdown: Omit<Breakdown, 'id' | 'reportedAt' | 'statusHistory' | 'activityLogs'> & { status: BreakdownStatus }) => {
        const newBreakdown: Breakdown = {
            ...breakdown,
            id: `bd-${Date.now()}`,
            reportedAt: new Date(),
            statusHistory: [{
                id: `su-${Date.now()}`,
                timestamp: new Date(),
                status: breakdown.status,
                updatedBy: breakdown.reportedBy,
            }],
            activityLogs: [],
        };
        setBreakdowns(prev => [newBreakdown, ...prev]);
    }
    
    const addBreakdownType = (breakdownType: Omit<BreakdownType, 'id'>): BreakdownType => {
        const newType = { ...breakdownType, id: `bt-${Date.now()}` };
        setBreakdownTypes(prev => [...prev, newType]);
        return newType;
    };

    const addTeam = (team: Omit<Team, 'id'>): Team => {
        const newTeam = { ...team, id: `team-${Date.now()}` };
        setTeams(prev => [...prev, newTeam]);
        return newTeam;
    };

    const updateBreakdown = (breakdown: Breakdown, newStatus: BreakdownStatus, updateDetails: string, teamId: string, newLogText: string, updatedBy: string) => {
        setBreakdowns(prev => prev.map(bd => {
            if (bd.id !== breakdown.id) return bd;

            const newHistory: StatusUpdate[] = [...bd.statusHistory];
            const newLogs: ActivityLog[] = [...bd.activityLogs];
            
            const hasStatusChanged = bd.statusHistory[bd.statusHistory.length - 1].status !== newStatus;
            
            if (hasStatusChanged || updateDetails) {
                 newHistory.push({
                    id: `su-${Date.now()}`,
                    timestamp: new Date(),
                    status: newStatus,
                    details: updateDetails,
                    updatedBy: updatedBy,
                });
            }

            if (newLogText) {
                newLogs.push({
                    id: `al-${Date.now()}`,
                    timestamp: new Date(),
                    logText: newLogText,
                    loggedBy: updatedBy,
                });
            }

            return {
                ...bd,
                teamId,
                statusHistory: newHistory,
                activityLogs: newLogs,
            };
        }));
    };


    const value = {
        teams,
        equipmentTypes,
        equipments,
        breakdownTypes,
        breakdowns,
        addEquipment,
        updateEquipment,
        addEquipmentType,
        addBreakdown,
        addBreakdownType,
        addTeam,
        updateBreakdown,
    };

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
