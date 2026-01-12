import { createClient, RedisClientType } from 'redis';
import { config } from './config';

let redisClient: RedisClientType | null = null;

export const getRedisClient = async (): Promise<RedisClientType> => {
  if (redisClient && redisClient.isOpen) {
    return redisClient;
  }

  redisClient = createClient({
    socket: {
      host: config.redis.host,
      port: config.redis.port,
    },
    password: config.redis.password,
  });

  redisClient.on('error', (err) => console.error('Redis Client Error:', err));
  redisClient.on('connect', () => console.log('Connected to Redis'));

  await redisClient.connect();
  return redisClient;
};

export const cacheService = {
  generateKey(userId: number, tags?: string[]): string {
    const tagsStr = tags && tags.length > 0 ? tags.sort().join(',') : 'all';
    return `notes:user:${userId}:tags:${tagsStr}`;
  },

  async set(key: string, data: any, ttl: number = config.cacheTTL): Promise<void> {
    try {
      const client = await getRedisClient();
      await client.setEx(key, ttl, JSON.stringify(data));
      console.log(`Cache SET: ${key}`);
    } catch (error) {
      console.error('Cache SET error:', error);
    }
  },

  async get<T>(key: string): Promise<T | null> {
    try {
      const client = await getRedisClient();
      const data = await client.get(key);
      if (data) {
        console.log(`Cache HIT: ${key}`);
        return JSON.parse(data) as T;
      }
      console.log(`Cache MISS: ${key}`);
      return null;
    } catch (error) {
      console.error('Cache GET error:', error);
      return null;
    }
  },

  async del(key: string): Promise<void> {
    try {
      const client = await getRedisClient();
      await client.del(key);
      console.log(`Cache DEL: ${key}`);
    } catch (error) {
      console.error('Cache DEL error:', error);
    }
  },

  async invalidateUserCache(userId: number): Promise<void> {
    try {
      const client = await getRedisClient();
      const pattern = `notes:user:${userId}:*`;
      const keys = await client.keys(pattern);
      if (keys.length > 0) {
        await client.del(keys);
        console.log(`Cache invalidated: ${keys.length} keys for user ${userId}`);
      }
    } catch (error) {
      console.error('Cache invalidation error:', error);
    }
  },
};

export const checkRedisHealth = async (): Promise<boolean> => {
  try {
    const client = await getRedisClient();
    await client.ping();
    return true;
  } catch {
    return false;
  }
};

export const closeRedis = async (): Promise<void> => {
  if (redisClient && redisClient.isOpen) {
    await redisClient.quit();
    console.log('Redis connection closed');
  }
};
