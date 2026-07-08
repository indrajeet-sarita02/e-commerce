import pino from 'pino';
import { env } from '../config/env';

const logger = pino({
  level: env.logLevel,
  transport: env.nodeEnv !== 'production'
    ? { target: 'pino-pretty' }
    : undefined,
});

export default logger;
