import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccessLog, PasswordRecoveryCode, User } from '../../entities';
import { MailModule } from '../mail/mail.module';
import { CaptchaModule } from '../captcha/captcha.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, PasswordRecoveryCode, AccessLog]),
    MailModule,
    CaptchaModule,
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
