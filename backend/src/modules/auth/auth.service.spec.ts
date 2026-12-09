import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import {
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UserService } from '../users/user.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

describe('AuthService', () => {
  let service: AuthService;
  let userService: {
    findByEmail: jest.Mock<any>;
    findByIdWithRefreshToken: jest.Mock<any>;
    updateRefreshToken: jest.Mock<any>;
  };
  let jwtService: { signAsync: jest.Mock<any> };
  let notificationsService: { sendPasswordResetEmail: jest.Mock<any> };
  let tokenStore: Map<string, any>;
  let prisma: {
    user: { update: jest.Mock<any>; findFirst: jest.Mock<any>; create: jest.Mock<any> };
    passwordResetToken: {
      deleteMany: jest.Mock<any>;
      create: jest.Mock<any>;
      findUnique: jest.Mock<any>;
      update: jest.Mock<any>;
    };
    $transaction: jest.Mock<any>;
  };

  beforeEach(async () => {
    userService = {
      findByEmail: jest.fn(),
      findByIdWithRefreshToken: jest.fn(),
      updateRefreshToken: jest.fn().mockResolvedValue(undefined),
    };

    jwtService = {
      signAsync: jest
        .fn()
        .mockResolvedValueOnce('mock-access-token')
        .mockResolvedValueOnce('mock-refresh-token'),
    };

    tokenStore = new Map<string, any>();

    prisma = {
      user: {
        update: jest.fn().mockResolvedValue({}),
        findFirst: jest.fn(),
        create: jest.fn(),
      },
      passwordResetToken: {
        deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
        create: jest.fn().mockImplementation(async ({ data }: any) => {
          const rec = { id: 'prt-1', usedAt: null, ...data };
          tokenStore.set(data.tokenHash, rec);
          return rec;
        }),
        findUnique: jest.fn().mockImplementation(async ({ where }: any) => {
          return tokenStore.get(where.tokenHash) ?? null;
        }),
        update: jest.fn().mockImplementation(async ({ where, data }: any) => {
          for (const rec of tokenStore.values()) {
            if (rec.id === where.id) {
              Object.assign(rec, data);
              return rec;
            }
          }
          return null;
        }),
      },
      $transaction: jest.fn().mockImplementation(async (ops: Promise<any>[]) => {
        return Promise.all(ops);
      }),
    };

    notificationsService = {
      sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
    };

    const configService = {
      get: jest.fn((key: string, defaultValue?: any) => {
        const map: Record<string, any> = {
          JWT_ACCESS_SECRET: 'test-access-secret',
          JWT_ACCESS_EXPIRES_IN: '900',
          JWT_REFRESH_SECRET: 'test-refresh-secret',
          JWT_REFRESH_EXPIRES_IN: '604800',
          FRONTEND_URL: 'http://localhost:3000',
          NODE_ENV: 'test',
        };
        return map[key] ?? defaultValue;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: userService },
        { provide: JwtService, useValue: jwtService },
        { provide: ConfigService, useValue: configService },
        { provide: PrismaService, useValue: prisma },
        { provide: NotificationsService, useValue: notificationsService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('refreshTokens (Token Rotation)', () => {
    it('xoay vòng cặp token mới và cập nhật hash vào DB khi refreshToken hợp lệ', async () => {
      const oldRefreshToken = 'valid-refresh-token';
      const hashedOldToken = await bcrypt.hash(oldRefreshToken, 10);

      (userService.findByIdWithRefreshToken as jest.Mock).mockResolvedValue({
        id: 'user-1',
        email: 'user@giftspace.vn',
        role: 'USER',
        refreshToken: hashedOldToken,
      });

      const tokens = await service.refreshTokens('user-1', oldRefreshToken);

      expect(tokens).toEqual({
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
      });
      expect(userService.updateRefreshToken).toHaveBeenCalledWith(
        'user-1',
        expect.any(String),
      );
      const savedHash = (userService.updateRefreshToken as jest.Mock).mock.calls[0][1];
      expect(await bcrypt.compare('mock-refresh-token', savedHash)).toBe(true);
    });

    it('ném ForbiddenException nếu refreshToken không khớp hoặc đã bị thu hồi', async () => {
      (userService.findByIdWithRefreshToken as jest.Mock).mockResolvedValue({
        id: 'user-1',
        email: 'user@giftspace.vn',
        role: 'USER',
        refreshToken: null,
      });

      await expect(service.refreshTokens('user-1', 'any-token')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('OAuth One-Time Code Exchange & Role preservation', () => {
    it('giữ nguyên role thật của user và chỉ cho phép đổi authCode đúng 1 lần', async () => {
      const adminUser = {
        id: 'admin-1',
        email: 'admin@giftspace.vn',
        name: 'GiftSpace Admin',
        role: 'ADMIN',
        avatar: null,
      };

      const code = await service.createOAuthCode(adminUser);
      expect(code).toHaveLength(64);

      const exchanged = service.exchangeOAuthCode(code);
      expect(exchanged.accessToken).toBe('mock-access-token');
      expect(exchanged.refreshToken).toBe('mock-refresh-token');
      expect(exchanged.user.role).toBe('ADMIN');

      // Gọi lại lần 2 phải thất bại vì one-time use
      expect(() => service.exchangeOAuthCode(code)).toThrow(UnauthorizedException);
    });
  });

  describe('forgotPassword & resetPassword', () => {
    it('tạo reset token, đổi mật khẩu mới và thu hồi refreshToken cũ', async () => {
      (userService.findByEmail as jest.Mock).mockResolvedValue({
        id: 'user-2',
        email: 'member@giftspace.vn',
      });

      const forgotRes = await service.forgotPassword({ email: 'member@giftspace.vn' });
      expect(forgotRes.devResetToken).toBeDefined();
      expect(notificationsService.sendPasswordResetEmail).toHaveBeenCalledWith(
        'member@giftspace.vn',
        expect.stringContaining('/reset-password?token='),
        forgotRes.devResetToken,
      );
      expect(prisma.passwordResetToken.create).toHaveBeenCalledTimes(1);

      const resetRes = await service.resetPassword({
        token: forgotRes.devResetToken!,
        newPassword: 'newSecurePassword123',
        confirmPassword: 'newSecurePassword123',
      });

      expect(resetRes.message).toContain('thành công');
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-2' },
        data: {
          password: expect.any(String),
          refreshToken: null,
        },
      });

      // Dùng lại token cũ phải bị từ chối
      await expect(
        service.resetPassword({
          token: forgotRes.devResetToken!,
          newPassword: 'anotherPassword123',
          confirmPassword: 'anotherPassword123',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
