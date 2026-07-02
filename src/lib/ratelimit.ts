import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// Lazy-construct the Redis client so the build doesn't crash on placeholder env values.
// Real env values are required at request time, not at module load.
let redisInstance: Redis | null = null;
function getRedis(): Redis {
  if (!redisInstance) {
    redisInstance = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
  }
  return redisInstance;
}

function lazyLimiter(prefix: string, tokens: number, window: '1 h') {
  let instance: Ratelimit | null = null;
  return {
    limit(identifier: string) {
      if (!instance) {
        instance = new Ratelimit({
          redis: getRedis(),
          limiter: Ratelimit.slidingWindow(tokens, window),
          prefix,
        });
      }
      return instance.limit(identifier);
    },
  };
}

export const quoteRatelimit = lazyLimiter('rl:quote', 3, '1 h');
export const chatRatelimit = lazyLimiter('rl:chat', 20, '1 h');
export const emergencyRatelimit = lazyLimiter('rl:emergency', 3, '1 h');
export const bookingRatelimit = lazyLimiter('rl:booking', 5, '1 h');
