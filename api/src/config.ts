import 'dotenv/config';

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:4000',
  webBaseUrl: process.env.WEB_BASE_URL || 'http://localhost:3000',
  databaseUrl: process.env.DATABASE_URL!,
  sessionCookieName: process.env.SESSION_COOKIE_NAME || 'b2b_session',
  sessionTtlHours: parseInt(process.env.SESSION_TTL_HOURS || '24', 10),
  passwordMinLength: parseInt(process.env.PASSWORD_MIN_LENGTH || '10', 10),
  resetTokenTtlMinutes: parseInt(process.env.RESET_TOKEN_TTL_MINUTES || '60', 10),
  smtp: {
    host: process.env.SMTP_HOST || 'localhost',
    port: parseInt(process.env.SMTP_PORT || '1025', 10),
    secure: (process.env.SMTP_SECURE || 'false') === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'no-reply@b2b.local'
  }
};
