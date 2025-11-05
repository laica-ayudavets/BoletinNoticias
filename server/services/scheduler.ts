import cron from "node-cron";
import { storage } from "../storage";
import { sendNewsletter } from "./emailService";

export function startScheduler() {
  // Check for scheduled newsletters every minute
  cron.schedule('* * * * *', async () => {
    try {
      const scheduledNewsletters = await storage.getScheduledNewsletters();
      const now = new Date();

      for (const newsletter of scheduledNewsletters) {
        if (newsletter.scheduledFor && newsletter.scheduledFor <= now) {
          console.log(`Sending scheduled newsletter: ${newsletter.id}`);

          const newsIds = newsletter.selectedNewsIds;
          const news = await storage.getNewsByIds(newsIds);

          const success = await sendNewsletter({
            subject: newsletter.subject,
            recipients: newsletter.recipients,
            news,
          });

          if (success) {
            await storage.updateNewsletter(newsletter.id, {
              status: 'sent',
              sentAt: new Date(),
            });
            console.log(`Newsletter ${newsletter.id} sent successfully`);
          } else {
            await storage.updateNewsletter(newsletter.id, {
              status: 'failed',
            });
            console.error(`Failed to send newsletter ${newsletter.id}`);
          }
        }
      }
    } catch (error) {
      console.error('Error in scheduler:', error);
    }
  });

  console.log('📅 Newsletter scheduler started');
}
