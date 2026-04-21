import dotenv from 'dotenv';
dotenv.config();

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

const corsOrigins = requiredEnv('CORS_ORIGIN')
  .split(',')
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);

export default {
  port: parseInt(process.env.PORT || '4000', 10),
  mongoUri: requiredEnv('MONGODB_URI'),
  jwtSecret: requiredEnv('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigins,
  authCookieName: process.env.AUTH_COOKIE_NAME || 'helpdesk_token',
  authCookieSecure: process.env.AUTH_COOKIE_SECURE === 'true',
};
