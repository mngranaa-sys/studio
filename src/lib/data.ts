
import { User, UserRole } from './types';

// This file now contains only the initial user data for seeding the database.
// All other data is now managed in Firestore.

export const initialUsers: { [key: string]: Omit<User, 'id'> } = {
  '1': { name: 'Admin User', role: 'Admin', email: 'admin@washery.watch' },
  '2': { name: 'Regular User', role: 'User', email: 'user@washery.watch' },
  '3': { name: 'Jane Smith', role: 'User', email: 'jane@washery.watch' },
  '4': { name: 'Mike Johnson', role: 'User', email: 'mike@washery.watch' },
};
