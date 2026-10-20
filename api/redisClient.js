import IORedis from 'ioredis';
import { Redis as UpstashRedis } from '@upstash/redis';

const DEFAULT_REDIS_URL =
  'redis://default:MWG7INzlvtNDpTfDj2oTup2E5LDO7LNz@dirt-string-lapis-87608.db.redis.io:11773';

let sharedClient = null;
let sharedWrapper = null;

const memoryStore = new Map();
const fallbackRedis = {
  async get(key) {
    return memoryStore.get(key) ?? null;
  },
  async set(key, val) {
    memoryStore.set(key, val);
    return 'OK';
  },
  async del(key) {
    memoryStore.delete(key);
    return 1;
  },
  async ping() {
    return 'PONG (memory)';
  },
};

export function getRedis() {
  if (sharedWrapper) {
    return sharedWrapper;
  }

  const redisUrl = (
    process.env.REDIS_URL ||
    process.env.KV_URL ||
    DEFAULT_REDIS_URL
  )
    .trim()
    .replace(/^["']|["']$/g, '');

  // 1. Conexão TCP Redis Cloud / Redis padrão (redis:// ou rediss://)
  if (redisUrl && (redisUrl.startsWith('redis://') || redisUrl.startsWith('rediss://'))) {
    try {
      sharedClient = new IORedis(redisUrl, {
        maxRetriesPerRequest: 3,
        connectTimeout: 10000,
        lazyConnect: false,
      });

      sharedClient.on('error', (err) => {
        console.error('[Redis Cloud Error]:', err.message);
      });

      sharedWrapper = {
        raw: sharedClient,
        async get(key) {
          const val = await sharedClient.get(key);
          if (val === null || val === undefined) return null;
          try {
            return JSON.parse(val);
          } catch {
            return val;
          }
        },
        async set(key, value) {
          const serialized =
            typeof value === 'string' ? value : JSON.stringify(value);
          return await sharedClient.set(key, serialized);
        },
        async del(key) {
          return await sharedClient.del(key);
        },
        async ping() {
          return await sharedClient.ping();
        },
      };

      return sharedWrapper;
    } catch (err) {
      console.error('Erro ao inicializar IORedis:', err);
    }
  }

  // 2. Fallback para Upstash HTTP REST caso configurado
  const restUrl =
    process.env.DB_KV_REST_API_URL ||
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL;

  const restToken =
    process.env.DB_KV_REST_API_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN;

  if (restUrl && restToken) {
    sharedWrapper = new UpstashRedis({ url: restUrl, token: restToken });
    return sharedWrapper;
  }

  return fallbackRedis;
}
