import nodemailer from "nodemailer";
import type { ScrapedNews } from "@shared/schema";

export interface EmailConfig {
  subject: string;
  recipients: string[];
  news: ScrapedNews[];
}

function generateEmailHTML(subject: string, news: ScrapedNews[]): string {
  const newsItems = news.map(item => `
    <div style="margin-bottom: 30px; padding: 20px; background-color: #f8f9fa; border-left: 4px solid #4a90e2; border-radius: 4px;">
      <h2 style="margin: 0 0 10px 0; color: #2c3e50; font-size: 20px;">
        ${item.title}
      </h2>
      <p style="margin: 0 0 10px 0; color: #7f8c8d; font-size: 14px;">
        <strong>${item.source}</strong> • ${new Date(item.createdAt).toLocaleDateString('es-ES', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}
      </p>
      <p style="margin: 0 0 15px 0; color: #34495e; font-size: 16px; font-style: italic; line-height: 1.5;">
        ${item.aiSummary || 'Resumen no disponible'}
      </p>
      <a href="${item.url}" 
         style="display: inline-block; padding: 10px 20px; background-color: #4a90e2; color: white; text-decoration: none; border-radius: 4px; font-size: 14px;">
        Leer artículo completo →
      </a>
    </div>
  `).join('');

  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; background-color: #ffffff;">
  <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <div style="border-bottom: 3px solid #4a90e2; padding-bottom: 20px; margin-bottom: 30px;">
      <h1 style="margin: 0; color: #2c3e50; font-size: 28px; font-weight: 700;">
        ${subject}
      </h1>
      <p style="margin: 10px 0 0 0; color: #7f8c8d; font-size: 14px;">
        Newsletter generado automáticamente con IA
      </p>
    </div>

    ${newsItems}

    <div style="margin-top: 40px; padding-top: 30px; border-top: 2px solid #ecf0f1; text-align: center; color: #95a5a6; font-size: 12px;">
      <p style="margin: 0;">Este newsletter fue generado automáticamente por Newsletter AI</p>
      <p style="margin: 10px 0 0 0;">
        © ${new Date().getFullYear()} Newsletter Automation Platform
      </p>
    </div>
  </div>
</body>
</html>
  `;
}

export async function sendNewsletter(config: EmailConfig): Promise<boolean> {
  try {
    // For development, log instead of sending
    if (process.env.NODE_ENV !== 'production') {
      console.log('📧 Email would be sent (dev mode):');
      console.log('Subject:', config.subject);
      console.log('Recipients:', config.recipients);
      console.log('News count:', config.news.length);
      return true;
    }

    // For production, configure real email service
    // Example with Gmail:
    // const transporter = nodemailer.createTransport({
    //   service: 'gmail',
    //   auth: {
    //     user: process.env.EMAIL_USER,
    //     pass: process.env.EMAIL_PASSWORD,
    //   },
    // });

    // For now, just return success
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

export function previewEmail(subject: string, news: ScrapedNews[]): string {
  return generateEmailHTML(subject, news);
}
