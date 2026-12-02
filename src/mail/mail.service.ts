
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  async sendEmail(
    recipients: string[],
    subject: string,
    message: string,
    files: Array<{
      originalname: string;
      buffer: Buffer;
      mimetype: string;
    }>
  ) {
    const attachments = files.map(file => ({
      filename: file.originalname,
      content: file.buffer,
      contentType: file.mimetype
    }));

    const results: string[] = [];

    for (const recipient of recipients) {
      try {
        await this.transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: recipient,
          subject,
          text: message,
          html: `
            <div style="font-family: Arial, sans-serif; white-space: pre-line;">
              ${this.escapeHtml(message)}
            </div>
          `,
          attachments
        });

        results.push(recipient);
      } catch (error) {
        console.error(`Errore invio email a ${recipient}:`, error);
      }
    }

    if (results.length === 0) {
      throw new InternalServerErrorException(
        'Non è stato possibile inviare nessuna email'
      );
    }

    return {
      message: 'Email inviate',
      sent: results
    };
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
