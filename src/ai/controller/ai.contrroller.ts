
import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  BadRequestException
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';

import { AiService } from '../service/ai.service';
@Controller('ai')
export class AiController {

  constructor(
    private readonly aiService: AiService
  ) {}

  @Post('analyze')
  @UseInterceptors(
    FileInterceptor('image', {
      limits: {
        fileSize: 50 * 1024 * 1024
      },
      fileFilter: (req, file, callback) => {
        const allowedTypes = [
          'image/jpeg',
          'image/png'
        ];

        if (!allowedTypes.includes(file.mimetype)) {
          return callback(
            new BadRequestException(
              'Only JPEG and PNG images are supported.'
            ),
            false
          );
        }

        callback(null, true);
      }
    })
  )
  async analyzeImage(
    @UploadedFile() file: {
    buffer: Buffer;
    mimetype: string;
    }   ) {

    if (!file) {
      throw new BadRequestException(
        'Image file is required.'
      );
    }

    return this.aiService.analyzeImage(
      file.buffer,
      file.mimetype
    );
  }
}
