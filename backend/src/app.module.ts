import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { validate } from './config/env.validation';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './core/prisma/prisma.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { AssetsModule } from './modules/assets/assets.module';

@Module({
  imports: [ConfigModule.forRoot({
    isGlobal: true,
    validate,
    envFilePath: '.env',
  }), PrismaModule, UsersModule, AuthModule, AssetsModule,],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
