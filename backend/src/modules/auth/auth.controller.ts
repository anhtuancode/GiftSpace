import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
  Res,
  Req
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './strategies/auth.guard';
import { JwtRefreshGuard } from './guard/jwt-refresh.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RolesGuard } from '../../common/guard/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { GitHubAuthGuard } from './guard/github-auth.guard';
import { GoogleAuthGuard } from './guard/google-auth.guard';
import type { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { registerDto } from './dto/register.dto';
import { ExchangeOAuthCodeDto } from './dto/exchange-oauth-code.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';


@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService,
    private readonly configService: ConfigService
  ) { }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('register')
  @HttpCode(HttpStatus.OK)
  register(@Body() registerDto: registerDto) {
    return this.authService.register(registerDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@CurrentUser() user: any) {
    return user;
  }

  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refreshTokens(
    @CurrentUser('id') userId: string,
    @CurrentUser('refreshToken') refreshToken: string,
  ) {
    return this.authService.refreshTokens(userId, refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@CurrentUser('id') userId: string) {
    return this.authService.logout(userId);
  }

  @Get('admin-only')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  adminOnlyDashboard(@CurrentUser() user: any) {
    return {
      message: `Chào mừng Quản trị viên ${user.name || user.email} đến với khu vực quản trị!`,
      adminInfo: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }


  @Get('google')
  @UseGuards(GoogleAuthGuard)
  async googleAuth() {
  }

  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  async googleAuthCallback(@Req() req: any, @Res() res: Response) {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');

    // Phòng trường hợp user từ chối quyền truy cập
    if (!req.user) {
      return res.redirect(`${frontendUrl}/?auth_error=cancelled`);
    }

    const code = await this.authService.createOAuthCode(req.user);

    return res.redirect(
      `${frontendUrl}/auth/callback?code=${encodeURIComponent(code)}`,
    );
  }


  @Get('github')
  @UseGuards(GitHubAuthGuard)
  async githubAuth() {
  }

  @Get('github/callback')
  @UseGuards(GitHubAuthGuard)
  async githubAuthCallback(@Req() req: any, @Res() res: Response) {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');

    if (!req.user) {
      return res.redirect(`${frontendUrl}/?auth_error=cancelled`);
    }

    const code = await this.authService.createOAuthCode(req.user);

    return res.redirect(
      `${frontendUrl}/auth/callback?code=${encodeURIComponent(code)}`,
    );
  }

  @Post('oauth/exchange')
  @HttpCode(HttpStatus.OK)
  exchangeOAuthCode(@Body() dto: ExchangeOAuthCodeDto) {
    return this.authService.exchangeOAuthCode(dto.code);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }
}