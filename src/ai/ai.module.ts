
import { Module } from '@nestjs/common';

import { AiController } from './controller/ai.contrroller';
import { AiService } from './service/ai.service';

@Module({
  controllers: [
    AiController
  ],
  providers: [
    AiService
  ],
  exports: [
    AiService
  ]
})
export class AiModule {}
