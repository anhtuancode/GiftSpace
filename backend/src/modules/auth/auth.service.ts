import { BadRequestException, ConflictException, ForbiddenException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { UserService } from '../users/user.service';
import { LoginDto } from './dto/login.dto';
import { registerDto } from './dto/register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { PrismaService } from '../../core/prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

interface OAuthCodeEntry {
  result: {
    tokens: { accessToken: string; refreshToken: string };
    user: {
      id: string;
      email: string;
      name: string | null;
      role: string;
      avatar: string | null;
    };
  };
  expiresAt: number;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly oauthCodes = new Map<string, OAuthCodeEntry>();
  private readonly OAUTH_CODE_TTL_MS = 60 * 1000; // 60 giây
  private readonly RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 phút

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) { }

  private async generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
        expiresIn: parseInt(this.configService.get<string>('JWT_ACCESS_EXPIRES_IN', '900'), 10),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: parseInt(this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '604800'), 10),
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private async updateRefreshTokenHash(userId: string, refreshToken: string) {
    const hash = await bcrypt.hash(refreshToken, 10);
    await this.userService.updateRefreshToken(userId, hash);
  }

  async login(loginDto: LoginDto) {
    const user = await this.userService.findByEmail(loginDto.email);
    if (!user || !user.password) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }

    const isMatch = await bcrypt.compare(loginDto.password, user.password);
    if (!isMatch) throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');

    const tokens = await this.generateTokens(user.id, user.email);
    await this.updateRefreshTokenHash(user.id, tokens.refreshToken);

    return {
      ...tokens,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    };
  }

  async refreshTokens(userId: string, refreshToken: string) {
    const user = await this.userService.findByIdWithRefreshToken(userId);
    if (!user || !user.refreshToken) {
      throw new ForbiddenException('Quyền truy cập bị từ chối');
    }

    const isMatched = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!isMatched) {
      throw new ForbiddenException('Quyền truy cập bị từ chối');
    }

    const tokens = await this.generateTokens(user.id, user.email);
    await this.updateRefreshTokenHash(user.id, tokens.refreshToken);

    return tokens;
  }

  async logout(userId: string) {
    await this.userService.updateRefreshToken(userId, null);
    return { message: 'Đăng xuất thành công' };
  }

  async loginWithOAuth(user: any) {
    const tokens = await this.generateTokens(user.id, user.email);

    // Băm và lưu refreshToken vào DB như bình thường
    const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 10);
    await this.userService.updateRefreshToken(user.id, hashedRefreshToken);

    return {
      tokens,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      },
    };
  }

  private pruneExpiredOAuthCodes() {
    const now = Date.now();
    for (const [key, entry] of this.oauthCodes.entries()) {
      if (entry.expiresAt <= now) {
        this.oauthCodes.delete(key);
      }
    }
  }

  async createOAuthCode(user: any): Promise<string> {
    this.pruneExpiredOAuthCodes();
    const result = await this.loginWithOAuth(user);
    const code = randomBytes(32).toString('hex');

    this.oauthCodes.set(code, {
      result,
      expiresAt: Date.now() + this.OAUTH_CODE_TTL_MS,
    });

    return code;
  }

  exchangeOAuthCode(code: string) {
    this.pruneExpiredOAuthCodes();
    const entry = this.oauthCodes.get(code);

    // Xóa ngay lập tức để đảm bảo chỉ dùng 1 lần (one-time use)
    this.oauthCodes.delete(code);

    if (!entry || entry.expiresAt <= Date.now()) {
      throw new UnauthorizedException('Mã xác thực OAuth không hợp lệ hoặc đã hết hạn');
    }

    return {
      accessToken: entry.result.tokens.accessToken,
      refreshToken: entry.result.tokens.refreshToken,
      tokens: entry.result.tokens,
      user: entry.result.user,
    };
  }

  async register(registerDto: registerDto) {
    const { email, phone, password, confirmPassword, name } = registerDto;

    if (password !== confirmPassword) {
      throw new BadRequestException("Password and confirm password do not match");
    }

    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email }, { phone }],
      },
      select: { email: true, phone: true },
    });
    if (existingUser) throw new ConflictException('Email or phone already exists')

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    return this.prisma.user.create({
      data: {
        email,
        name,
        phone,
        password: hashedPassword,
      },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        updatedAt: true,
      },
    })
  }

  private hashResetToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.userService.findByEmail(email);

    const genericMessage =
      'Nếu email tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu đã được gửi (hiệu lực 15 phút).';

    if (!user) {
      return { message: genericMessage };
    }

    const token = randomBytes(24).toString('hex');
    const tokenHash = this.hashResetToken(token);
    const expiresAt = new Date(Date.now() + this.RESET_TOKEN_TTL_MS);

    // Dọn token hết hạn/cũ của user và lưu token mới bền vững vào DB
    await this.prisma.$transaction([
      this.prisma.passwordResetToken.deleteMany({
        where: {
          OR: [{ userId: user.id }, { expiresAt: { lte: new Date() } }],
        },
      }),
      this.prisma.passwordResetToken.create({
        data: {
          tokenHash,
          userId: user.id,
          expiresAt,
        },
      }),
    ]);

    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000').replace(/\/+$/, '');
    const resetLink = `${frontendUrl}/reset-password?token=${token}`;
    const isProduction = this.configService.get<string>('NODE_ENV') === 'production';

    await this.notificationsService.sendPasswordResetEmail(user.email, resetLink, token);
    this.logger.log(`[Password Reset] Issued DB token for ${user.email}`);

    return {
      message: genericMessage,
      ...(!isProduction ? { devResetToken: token, devResetLink: resetLink } : {}),
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    if (dto.newPassword !== dto.confirmPassword) {
      throw new BadRequestException('Mật khẩu mới và xác nhận mật khẩu không khớp');
    }

    const rawToken = dto.token.trim();
    const tokenHash = this.hashResetToken(rawToken);
    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!record || record.usedAt !== null || record.expiresAt <= new Date()) {
      throw new BadRequestException('Mã đặt lại mật khẩu không hợp lệ hoặc đã hết hạn');
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

    // Đánh dấu đã dùng 1 lần, đổi mật khẩu và thu hồi phiên đăng nhập cũ trong $transaction
    await this.prisma.$transaction([
      this.prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: {
          password: hashedPassword,
          refreshToken: null,
        },
      }),
    ]);

    return {
      message: 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.',
    };
  }
}