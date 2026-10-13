import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-github2';
import { ConfigService } from '@nestjs/config';
import { AuthProvider } from '@prisma/client';
import { UserService } from '../../users/user.service';

@Injectable()
export class GitHubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {
    super({
      clientID: configService.get<string>('GITHUB_CLIENT_ID')!,
      clientSecret: configService.get<string>('GITHUB_CLIENT_SECRET')!,
      callbackURL: configService.get<string>('GITHUB_CALLBACK_URL')!,
      scope: ['user:email'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: (err: any, user: any) => void,
  ): Promise<any> {
    const { id, username, displayName, emails, photos } = profile;

    // Lấy email chính (nếu có mảng emails) hoặc fallback email mặc định
    const email = emails?.[0]?.value || `${username}@github.giftspace.vn`;
    const name = displayName || username;
    const avatar = photos?.[0]?.value;

    const user = await this.userService.validateOAuthUser({
      email,
      name,
      avatar,
      provider: AuthProvider.GITHUB,
      providerId: id,
    });

    done(null, user);
  }
}