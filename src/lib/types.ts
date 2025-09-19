
import { Timestamp } from 'firebase/firestore';

export type UserRole = 'Admin' | 'User';

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type Section = {
  id: string;
  name: string;
};

export type Equipment = {
  id: string;
  unitNo: string;
  typeId: string;
  sectionId: string;
  specifications: string;
};

export type EquipmentType = {
  id: string;
  name: string;
};

export type BreakdownStatus = 'Maintenance not started yet' | 'Maintenance started' | 'Under Progress' | 'Pending' | 'Ready to operate';

export type StatusUpdate = {
  id: string;
  timestamp: Date | Timestamp;
  status: BreakdownStatus;
  updatedBy: string; // userName
};

export type ActivityLog = {
  id: string;
  timestamp: Date | Timestamp;
  logText: string;
  loggedBy: string; // userName
};

export type Team = {
  id: string;
  name: string;
  members?: number;
};

export type BreakdownType = {
  id: string;
  name: string;
};

export type Breakdown = {
  id: string;
  equipmentId: string;
  reportedAt: Date | Timestamp;
  breakdownDetails: string;
  breakdownTypeId: string;
  reportedBy: string; // userName
  teamId?: string;
  statusHistory: StatusUpdate[];
  activityLogs: ActivityLog[];
};

// Combined type for easy display
export type BreakdownView = {
  id:string;
  unitNo: string;
  equipmentType: string;
  breakdownType: string;
  breakdownDetails: string;
  reportedAt: Date;
  team?: string;
  status: BreakdownStatus;
  duration: string;
  breakdown: Breakdown;
};

    
