import 'dotenv/config';

import { neon } from '@neondatabase/serverless';
import {drizzle} from 'drizzle-orm/neon-http';

// Create SQL client
const client = neon(process.env.DATABASE_URL);

//  create sql database instance
const db = drizzle(client);

export default db;