import { BadRequestException, ConflictException, ForbiddenException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { UserService } from '../users/user.service';
import { LoginDto } from './dto/login.dto';
import { registerDto } from './dto/register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { PrismaService } from '../../core/prisma/prisma.service';

interface PasswordResetEntry {
  userId: string;
  email: string;
  expiresAt: number;
}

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
  private readonly resetTokens = new Map<string, PasswordResetEntry>();
  private readonly RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 phút

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService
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

  private pruneExpiredResetTokens() {
    const now = Date.now();
    for (const [token, entry] of this.resetTokens.entries()) {
      if (entry.expiresAt <= now) {
        this.resetTokens.delete(token);
      }
    }
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    this.pruneExpiredResetTokens();
    const email = dto.email.trim().toLowerCase();
    const user = await this.userService.findByEmail(email);

    const genericMessage =
      'Nếu email tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu đã được gửi (hiệu lực 15 phút).';

    if (!user) {
      return { message: genericMessage };
    }

    const token = randomBytes(24).toString('hex');
    this.resetTokens.set(token, {
      userId: user.id,
      email: user.email,
      expiresAt: Date.now() + this.RESET_TOKEN_TTL_MS,
    });

    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');
    const resetLink = `${frontendUrl}/reset-password?token=${token}`;
    const isProduction = this.configService.get<string>('NODE_ENV') === 'production';

    this.logger.log(
      `[Password Reset] Email: ${user.email} | Token: ${token} | Link: ${resetLink}`,
    );

    return {
      message: genericMessage,
      ...(!isProduction ? { devResetToken: token, devResetLink: resetLink } : {}),
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    this.pruneExpiredResetTokens();

    if (dto.newPassword !== dto.confirmPassword) {
      throw new BadRequestException('Mật khẩu mới và xác nhận mật khẩu không khớp');
    }

    const entry = this.resetTokens.get(dto.token.trim());
    if (!entry || entry.expiresAt <= Date.now()) {
      this.resetTokens.delete(dto.token.trim());
      throw new BadRequestException('Mã đặt lại mật khẩu không hợp lệ hoặc đã hết hạn');
    }

    // Xóa token ngay lập tức để chỉ sử dụng 1 lần
    this.resetTokens.delete(dto.token.trim());

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

    await this.prisma.user.update({
      where: { id: entry.userId },
      data: {
        password: hashedPassword,
        refreshToken: null, // Thu hồi phiên đăng nhập cũ
      },
    });

    return {
      message: 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.',
    };
  }
}