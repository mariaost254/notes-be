import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config';
import { initDatabase, checkDbHealth, closeDb } from './db';
import { getRedisClient, checkRedisHealth, closeRedis } from './redis';
import routes from './routes';
import { errorHandler, notFoundHandler, basicRateLimiter } from './middleware';
import { metricsMiddleware, metricsHandler } from './utils/metrics';

const app: Application = express();

app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(metricsMiddleware);
app.use(basicRateLimiter);

app.get('/health', async (_req, res) => {
  const dbHealthy = await checkDbHealth();
  const redisHealthy = await checkRedisHealth();
  
  const status = dbHealthy && redisHealthy ? 'healthy' : 'unhealthy';
  const statusCode = status === 'healthy' ? 200 : 503;
  
  res.status(statusCode).json({
    status,
    instance: config.instanceId,
    timestamp: new Date().toISOString(),
    services: {
      database: dbHealthy ? 'healthy' : 'unhealthy',
      redis: redisHealthy ? 'healthy' : 'unhealthy',
    },
  });
});

app.get('/metrics', metricsHandler);
app.use('/api', routes);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async (): Promise<void> => {
  try {
    console.log('Initializing database...');
    await initDatabase();
    
    console.log('Connecting to Redis...');
    await getRedisClient();
    
    // Start Express server
    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
      console.log(`Instance ID: ${config.instanceId}`);
      console.log(`Health check: http://localhost:${config.port}/health`);
      console.log(`Metrics: http://localhost:${config.port}/metrics`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

const shutdown = async (signal: string): Promise<void> => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  
  try {
    await closeRedis();
    await closeDb();
    console.log('Cleanup completed. Exiting.');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

startServer();

export default app;
