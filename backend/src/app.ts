import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { swaggerDoc } from './config/swagger';
import { errorHandler } from './common/errors/error-handler';
import { generalLimiter } from './common/middleware/rate-limit';
import routes from './routes';
import logger from './lib/logger';

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: env.corsOrigins,
  credentials: true,
}));
app.use(compression());
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
if (!env.isVercel) {
  app.use(generalLimiter);
}

app.disable('x-powered-by');

if (!env.isVercel) {
  const publicDir = path.join(__dirname, '../public');
  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
  }
}

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc, {
  customCssUrl: 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui.min.css',
  customSiteTitle: 'E-Commerce API Docs',
}));

app.use(routes);

app.get('/health', (_req, res) => {
  res.json({ success: true, message: 'API is running', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

export default app;
