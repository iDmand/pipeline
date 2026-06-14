import { Redis } from '@upstash/redis';

const ACCESS_KEY = 'portal:access';

let redis = null;
if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  redis = Redis.fromEnv();
}

// In-memory fallback so local dev works without a database.
// (This is NOT durable across restarts or serverless invocations — set up
// Upstash for real persistence in production.)
const memLog = [];

export async function logAccess(entry) {
  if (redis) {
    await redis.lpush(ACCESS_KEY, JSON.stringify(entry));
  } else {
    memLog.unshift(entry);
    console.log('[portal access]', entry);
  }
}

export async function getAccessLog(limit = 1000) {
  if (redis) {
    const items = await redis.lrange(ACCESS_KEY, 0, limit - 1);
    return items.map((i) => (typeof i === 'string' ? safeParse(i) : i)).filter(Boolean);
  }
  return memLog.slice(0, limit);
}

function safeParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

export const storageMode = redis ? 'upstash' : 'memory';
