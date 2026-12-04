import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../../..');

dotenv.config({ path: path.join(rootDir, '.env') });

export const env = {
  port: Number(process.env.PORT || 5001),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  databaseUrl:
    process.env.DATABASE_URL ||
    `postgresql://${process.env.PGUSER || 'postgres'}${
      process.env.PGPASSWORD ? `:${process.env.PGPASSWORD}` : ''
    }@${process.env.PGHOST || '127.0.0.1'}:${process.env.PGPORT || 5432}/${
      process.env.PGDATABASE || 'fundora'
    }`,
  jwtSecret: process.env.JWT_SECRET || 'fundora_dev_fallback_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  deepseekApiKey: process.env.DEEPSEEK_API_KEY || '',
  deepseekBaseUrl: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
  deepseekModel: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
  agentRuntime: process.env.AGENT_RUNTIME || 'deepseek-harness',
  uploadsDir: path.join(rootDir, 'server', 'uploads'),
};
