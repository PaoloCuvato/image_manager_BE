
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthService } from './service/auth.service';
import { AuthController } from './controller/auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';

import { UsersModule } from '../users/users.module';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
@Module({
  imports: [
    UsersModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'development-secret-change-me',
      signOptions: {
        expiresIn: '1d'
      }
    })
  ],
  controllers: [
    AuthController
  ],
    providers: [
    AuthService,
    JwtStrategy,
    JwtAuthGuard
    ],
    exports: [
    AuthService,
    JwtAuthGuard
    ]
})
export class AuthModule {}
