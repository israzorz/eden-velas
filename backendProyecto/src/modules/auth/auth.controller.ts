import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import type { AuthUser } from '../../common/interfaces/auth-user.interface';
import type { UserDto } from '../../common/mappers';
import { requestMeta } from '../../common/utils/request-meta';
import { AuthService, type AuthSessionDto, type RecoveryRequestResultDto } from './auth.service';
import {
  LoginDto,
  RecoveryConfirmDto,
  RecoveryRequestDto,
  RegisterDto,
} from './dto/auth.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto, @Req() request: Request): Promise<AuthSessionDto> {
    return this.authService.login(dto, requestMeta(request));
  }

  @Public()
  @Post('register')
  register(@Body() dto: RegisterDto, @Req() request: Request): Promise<{ message: string }> {
    return this.authService.register(dto, requestMeta(request));
  }

  @ApiBearerAuth()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@CurrentUser() user: AuthUser, @Req() request: Request): Promise<void> {
    await this.authService.logout(user, requestMeta(request));
  }

  @ApiBearerAuth()
  @Get('me')
  me(@CurrentUser() user: AuthUser): Promise<UserDto> {
    return this.authService.me(user.id);
  }

  @Public()
  @Post('recovery/request')
  @HttpCode(HttpStatus.OK)
  requestRecovery(
    @Body() dto: RecoveryRequestDto,
    @Req() request: Request,
  ): Promise<RecoveryRequestResultDto> {
    return this.authService.requestRecovery(dto, requestMeta(request));
  }

  @Public()
  @Post('recovery/confirm')
  @HttpCode(HttpStatus.NO_CONTENT)
  async confirmRecovery(
    @Body() dto: RecoveryConfirmDto,
    @Req() request: Request,
  ): Promise<void> {
    await this.authService.confirmRecovery(dto, requestMeta(request));
  }

  @Public()
  @Post('recovery/email-password')
  @HttpCode(HttpStatus.OK)
  async enviarContrasenaPorCorreo(
    @Body() dto: { identifier: string },
    @Req() request: Request,
  ): Promise<{ message: string }> {
    return this.authService.enviarContrasenaPorCorreo(dto, requestMeta(request));
  }
}
