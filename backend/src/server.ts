import app from './app';
import { env } from './config/env';
import logger from './lib/logger';

const server = app.listen(env.port, () => {
  logger.info(`Server running in ${env.nodeEnv} mode on port ${env.port}`);
  logger.info(`API available at http://localhost:${env.port}${env.apiPrefix}`);
});

process.on('unhandledRejection', (err: Error) => {
  logger.error({ err }, 'Unhandled Rejection');
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err: Error) => {
  logger.error({ err }, 'Uncaught Exception');
  server.close(() => process.exit(1));
});

export default server;
