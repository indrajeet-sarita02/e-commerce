import pino from 'pino';
import { env } from '../config/env';

const logger = pino({
  level: env.logLevel,
  ...(env.nodeEnv !== 'production' && !env.isVercel
    ? { transport: { target: 'pino-pretty' } }
    : {}),
});

export default logger;
