import 'dotenv/config';
import { defineConfig } from 'prisma/config';

const buildDatabaseUrl = (): string => {
  const raw = process.env.DATABASE_URL;
  if (raw && !raw.includes('${')) {
    return raw;
  }
  const user = process.env.DB_USER ?? 'postgres';
  const password = process.env.DB_PASSWORD ?? 'your_password_here';
  const host = process.env.DB_HOST ?? 'localhost';
  const port = process.env.DB_PORT ?? '5432';
  const dbName = process.env.DB_NAME ?? 'keebs_db';
  return `postgresql://${user}:${password}@${host}:${port}/${dbName}?schema=public`;
};

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: buildDatabaseUrl(),
  },
});
