import { setupDatabase } from '../src/config/setup.js';

const db = setupDatabase();
console.log('Database ready:', db.name);
