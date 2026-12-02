
import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UploadedFiles,
  UseInterceptors
} from '@nestjs/common';

import { FilesInterceptor } from '@nestjs/platform-express';
import { MailService } from './mail.service';

@Controller('mail')
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @Post('send')
  @UseInterceptors(
    FilesInterceptor('attachments', 20, {
      limits: {
        fileSize: 100 * 1024 * 1024
      }
    })
  )
  async sendEmail(
    @Body() body: {
      recipients: string;
      subject: string;
      message: string;
    },
    @UploadedFiles() files: Parameters<MailService['sendEmail']>[3]
  ) {
    let recipients: string[];

    try {
      recipients = JSON.parse(body.recipients);
    } catch {
      throw new BadRequestException(
        'Il formato dei destinatari non è valido'
      );
    }

    if (!Array.isArray(recipients) || recipients.length === 0) {
      throw new BadRequestException(
        'Devi selezionare almeno un destinatario'
      );
    }

    if (!body.subject?.trim() || !body.message?.trim()) {
      throw new BadRequestException(
        'Oggetto e messaggio sono obbligatori'
      );
    }

    if (!files || files.length === 0) {
      throw new BadRequestException(
        'Devi allegare almeno un’immagine'
      );
    }

    return this.mailService.sendEmail(
      recipients,
      body.subject.trim(),
      body.message.trim(),
      files
    );
  }
}
