import 'dotenv/config';

export default {
  schema: './src/models/*.js',
  dialect: 'postgresql',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL
  }
};