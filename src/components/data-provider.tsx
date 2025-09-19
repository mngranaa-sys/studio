
"use client";

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { 
    Team, 
    EquipmentType, 
    Equipment, 
    BreakdownType, 
    Breakdown,
    BreakdownStatus,
    Section,
} from '@/lib/types';
import { 
    onDataSnapshot
} from '@/services/firestore';
import { 
    addTeam as addTeamAction, 
    addEquipmentType as addEquipmentTypeAction, 
    addEquipment as addEquipmentAction, 
    addBreakdown as addBreakdownAction, 
    addBreakdownType as addBreakdownTypeAction, 
    updateBreakdown as updateBreakdownAction, 
    updateEquipment as updateEquipmentAction,
    addSection as addSectionAction,
    deleteBreakdown as deleteBreakdownAction,
    deleteEquipment as deleteEquipmentAction,
    deleteSection as deleteSectionAction,
    deleteEquipmentType as deleteEquipmentTypeAction,
    deleteBreakdownType as deleteBreakdownTypeAction,
} from '@/services/actions';
import { useToast } from '@/hooks/use-toast';

interface DataContextType {
    teams: Team[];
    sections: Section[];
    equipmentTypes: EquipmentType[];
    equipments: Equipment[];
    breakdownTypes: BreakdownType[];
    breakdowns: Breakdown[];
    addEquipment: (equipment: Omit<Equipment, 'id'>) => Promise<void>;
    updateEquipment: (equipment: Equipment) => Promise<void>;
    deleteEquipment: (equipmentId: string) => Promise<void>;
    addEquipmentType: (equipmentType: Omit<EquipmentType, 'id'>) => Promise<EquipmentType>;
    deleteEquipmentType: (id: string) => Promise<void>;
    addSection: (section: Omit<Section, 'id'>) => Promise<Section>;
    deleteSection: (id: string) => Promise<void>;
    addBreakdown: (breakdown: Omit<Breakdown, 'id' | 'reportedAt' | 'statusHistory' | 'activityLogs'> & { status: BreakdownStatus, initialLog?: string, teamId?: string }) => Promise<void>;
    deleteBreakdown: (breakdownId: string) => Promise<void>;
    addBreakdownType: (breakdownType: Omit<BreakdownType, 'id'>) => Promise<BreakdownType>;
    deleteBreakdownType: (id: string) => Promise<void>;
    addTeam: (team: Omit<Team, 'id'>) => Promise<Team>;
    updateBreakdown: (breakdown: Breakdown, newStatus: BreakdownStatus, teamId: string, newLogText: string, updatedBy: string) => Promise<void>;
    loading: boolean;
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
    const [teams, setTeams] = useState<Team[]>([]);
    const [sections, setSections] = useState<Section[]>([]);
    const [equipmentTypes, setEquipmentTypes] = useState<EquipmentType[]>([]);
    const [equipments, setEquipments] = useState<Equipment[]>([]);
    const [breakdownTypes, setBreakdownTypes] = useState<BreakdownType[]>([]);
    const [breakdowns, setBreakdowns] = useState<Breakdown[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();
    
    useEffect(() => {
        setLoading(true);
        const unsubscribe = onDataSnapshot(
            (data) => {
                setTeams(data.teams);
                setSections(data.sections);
                setEquipmentTypes(data.equipmentTypes);
                setEquipments(data.equipments);
                setBreakdownTypes(data.breakdownTypes);
                setBreakdowns(data.breakdowns);
                setLoading(false);
            },
            (error) => {
                console.error("Error fetching data:", error);
                toast({
                    variant: "destructive",
                    title: "Error fetching data",
                    description: "Could not load data from the database."
                });
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [toast]);


    const addEquipment = async (equipment: Omit<Equipment, 'id'>) => {
        await addEquipmentAction(equipment);
    };

    const updateEquipment = async (updatedEquipment: Equipment) => {
        await updateEquipmentAction(updatedEquipment);
    };

    const deleteEquipment = async (equipmentId: string) => {
        await deleteEquipmentAction(equipmentId);
    };

    const addEquipmentType = async (equipmentType: Omit<EquipmentType, 'id'>): Promise<EquipmentType> => {
        return await addEquipmentTypeAction(equipmentType);
    };
    
    const deleteEquipmentType = async (id: string) => {
        await deleteEquipmentTypeAction(id);
    }

    const addSection = async (section: Omit<Section, 'id'>): Promise<Section> => {
        return await addSectionAction(section);
    };

    const deleteSection = async (id: string) => {
        await deleteSectionAction(id);
    }
    
    const addBreakdown = async (breakdown: Omit<Breakdown, 'id' | 'reportedAt' | 'statusHistory' | 'activityLogs'> & { status: BreakdownStatus, initialLog?: string, teamId?: string }) => {
       await addBreakdownAction(breakdown);
    }

    const deleteBreakdown = async (breakdownId: string) => {
        await deleteBreakdownAction(breakdownId);
    };
    
    const addBreakdownType = async (breakdownType: Omit<BreakdownType, 'id'>): Promise<BreakdownType> => {
        return await addBreakdownTypeAction(breakdownType);
    };
    
    const deleteBreakdownType = async (id: string) => {
        await deleteBreakdownTypeAction(id);
    }

    const addTeam = async (team: Omit<Team, 'id'>): Promise<Team> => {
        return await addTeamAction(team);
    };

    const updateBreakdown = async (breakdown: Breakdown, newStatus: BreakdownStatus, teamId: string, newLogText: string, updatedBy: string) => {
        await updateBreakdownAction(breakdown.id, newStatus, teamId, newLogText, updatedBy);
    };


    const value = {
        teams,
        sections,
        equipmentTypes,
        equipments,
        breakdownTypes,
        breakdowns,
        addEquipment,
        updateEquipment,
        deleteEquipment,
        addEquipmentType,
        deleteEquipmentType,
        addSection,
        deleteSection,
        addBreakdown,
        deleteBreakdown,
        addBreakdownType,
        deleteBreakdownType,
        addTeam,
        updateBreakdown,
        loading,
    };

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
