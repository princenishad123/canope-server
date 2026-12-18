import cron from 'node-cron';

const HEALTH_URL = `${process.env.SERVER_URL}/health`;

export const startHealthCron = () => {
  cron.schedule('*/12 * * * *', async () => {
    try {
      const response = await fetch(HEALTH_URL);

      console.log(`[CRON] Health API: ${response.status} - ${new Date().toISOString()}`);
    } catch (error) {
      console.error('[CRON] Health check failed:', error);
    }
  });

  console.log('[CRON] Health job started - Every 12 minutes');
};
