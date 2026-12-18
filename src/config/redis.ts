import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: 3,
  retryStrategy(times) {
    return Math.min(times * 500, 3000);
  },
});

redis.on('connect', () => {
  console.log('Redis connected successfully');
});

redis.on('ready', () => {
  console.log('Redis is ready');
});

redis.on('error', (error) => {
  console.error('Redis Error:', error.message);
});

export default redis;
