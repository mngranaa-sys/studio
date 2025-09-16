import { Equipment, EquipmentType, Breakdown, Team, BreakdownType, User } from './types';

export const initialUsers: { [key: string]: User } = {
  '1': { id: '1', name: 'Admin User', role: 'Admin', email: 'admin@washery.watch' },
  '2': { id: '2', name: 'Regular User', role: 'User', email: 'user@washery.watch' },
  '3': { id: '3', name: 'Jane Smith', role: 'User', email: 'jane@washery.watch' },
  '4': { id: '4', name: 'Mike Johnson', role: 'User', email: 'mike@washery.watch' },
};

export let initialTeams: Team[] = [
  { id: 'team-1', name: 'Alpha Maintenance' },
  { id: 'team-2', name: 'Bravo Electrical' },
  { id: 'team-3', name: 'Charlie Mechanical' },
];

export let initialEquipmentTypes: EquipmentType[] = [
  { id: 'et-1', name: 'Vibrating Screen' },
  { id: 'et-2', name: 'Slurry Pump' },
  { id: 'et-3', name: 'Conveyor Belt' },
  { id: 'et-4', name: 'Centrifuge' },
];

export let initialEquipments: Equipment[] = [
  { id: 'eq-1', unitNo: 'VS-01', typeId: 'et-1', specifications: 'Dual-motor, 2.5m x 6m' },
  { id: 'eq-2', unitNo: 'SP-05', typeId: 'et-2', specifications: 'Warman 10/8 AH' },
  { id: 'eq-3', unitNo: 'CB-03', typeId: 'et-3', specifications: '1200mm width, 50m length' },
  { id: 'eq-4', unitNo: 'CF-02', typeId: 'et-4', specifications: 'Humboldt-Wedag SCZ 1050' },
  { id: 'eq-5', unitNo: 'VS-02', typeId: 'et-1', specifications: 'Single-motor, 2m x 5m' },
];

export let initialBreakdownTypes: BreakdownType[] = [
    { id: 'bt-1', name: 'Mechanical Failure' },
    { id: 'bt-2', name: 'Electrical Fault' },
    { id: 'bt-3', name: 'Structural Damage' },
    { id: 'bt-4', name: 'Hydraulic Leak' },
];

export let initialBreakdowns: Breakdown[] = [
  {
    id: 'bd-1',
    equipmentId: 'eq-1',
    reportedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    breakdownDetails: 'Excessive vibration and noise from motor side.',
    breakdownTypeId: 'bt-1',
    reportedBy: initialUsers['2'].name,
    teamId: 'team-1',
    statusHistory: [
      { id: 'su-1-1', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), status: 'Started', updatedBy: initialUsers['2'].name },
      { id: 'su-1-2', timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), status: 'Under Progress', details: 'Technician on-site. Initial inspection suggests bearing failure.', updatedBy: initialUsers['1'].name },
    ],
    activityLogs: [
      { id: 'al-1-1', timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), logText: 'John from Alpha Team arrived.', loggedBy: initialUsers['1'].name },
      { id: 'al-1-2', timestamp: new Date(Date.now() - 0.5 * 60 * 60 * 1000), logText: 'Bearing assembly dismantled for inspection.', loggedBy: initialUsers['1'].name },
    ],
  },
  {
    id: 'bd-2',
    equipmentId: 'eq-3',
    reportedAt: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
    breakdownDetails: 'Belt is torn near the splice joint.',
    breakdownTypeId: 'bt-3',
    reportedBy: initialUsers['2'].name,
    teamId: 'team-3',
    statusHistory: [
      { id: 'su-2-1', timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), status: 'Not started yet', updatedBy: initialUsers['2'].name },
      { id: 'su-2-2', timestamp: new Date(Date.now() - 7 * 60 * 60 * 1000), status: 'Started', updatedBy: initialUsers['1'].name },
      { id: 'su-2-3', timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), status: 'Under Progress', details: 'Belt section removed. Preparing for vulcanizing.', updatedBy: initialUsers['1'].name },
      { id: 'su-2-4', timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), status: 'Pending', details: 'Waiting for vulcanizing material to cure.', updatedBy: initialUsers['1'].name },
    ],
    activityLogs: [],
  },
  {
    id: 'bd-3',
    equipmentId: 'eq-2',
    reportedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    breakdownDetails: 'Pump not starting. No power at local panel.',
    breakdownTypeId: 'bt-2',
    reportedBy: initialUsers['1'].name,
    teamId: 'team-2',
    statusHistory: [
      { id: 'su-3-1', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), status: 'Started', updatedBy: initialUsers['1'].name },
      { id: 'su-3-2', timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000), status: 'Under Progress', details: 'Checked fuses, all OK. Tracing power cable from MCC.', updatedBy: initialUsers['1'].name },
      { id: 'su-3-3', timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000), status: 'Ready to operate', details: 'Cable fault located and repaired. Pump tested OK.', updatedBy: initialUsers['1'].name },
    ],
    activityLogs: [
        { id: 'al-3-1', timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000), logText: 'Electrical team investigating.', loggedBy: initialUsers['1'].name },
    ],
  },
   {
    id: 'bd-4',
    equipmentId: 'eq-4',
    reportedAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    breakdownDetails: 'Hydraulic oil leakage observed from the main cylinder seal.',
    breakdownTypeId: 'bt-4',
    reportedBy: initialUsers['2'].name,
    statusHistory: [
      { id: 'su-4-1', timestamp: new Date(Date.now() - 30 * 60 * 1000), status: 'Not started yet', updatedBy: initialUsers['2'].name },
    ],
    activityLogs: [],
  },
];
