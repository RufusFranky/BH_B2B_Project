import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import { healthRouter } from './routes/health.js';
import { authRouter } from './routes/auth.js';
import { adminRouter } from './routes/admin.js';

const app = express();

app.use(helmet());
app.use(express.json());
app.use(cookieParser());

// CORS for local dev (web on 3000). If you deploy as same origin, you can remove this.
app.use(
  cors({
    origin: config.webBaseUrl,
    credentials: true
  })
);

app.use(healthRouter);
app.use(authRouter);
app.use(adminRouter);

app.listen(config.port, () => {
  console.log(`API listening on ${config.port}`);
});
