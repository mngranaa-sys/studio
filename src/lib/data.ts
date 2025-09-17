
import { Equipment, EquipmentType, Breakdown, Team, BreakdownType, User } from './types';

// This file now contains only the initial user data for authentication purposes.
// All other data is now managed in Firestore.

export const initialUsers: { [key: string]: User } = {
  '1': { id: '1', name: 'Admin User', role: 'Admin', email: 'admin@washery.watch' },
  '2': { id: '2', name: 'Regular User', role: 'User', email: 'user@washery.watch' },
  '3': { id: '3', name: 'Jane Smith', role: 'User', email: 'jane@washery.watch' },
  '4': { id: '4', name: 'Mike Johnson', role: 'User', email: 'mike@washery.watch' },
};
