import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './core/prisma/prisma.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              count: jest.fn<() => Promise<number>>().mockResolvedValue(3),
            },
          },
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('health check', () => {
    it('trả về trạng thái ok và thông tin GiftSpace Backend API', async () => {
      const res = await appController.getHello();
      expect(res.status).toBe('ok');
      expect(res.service).toBe('GiftSpace Backend API');
      expect(res.userCount).toBe(3);
    });
  });
});
