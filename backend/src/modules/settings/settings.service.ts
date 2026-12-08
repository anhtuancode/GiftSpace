import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../core/prisma/prisma.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

export interface SystemSettingsData {
  brandName: string;
  zaloPhone: string;
  contactEmail: string;
  siteDomain: string;
  bankId: string;
  bankAccountNo: string;
  bankAccountName: string;
  usdToVndRate: number;
}

@Injectable()
export class SettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  private getDefaults(): SystemSettingsData {
    const envRate = Number(this.configService.get<number>('USD_TO_VND_RATE', 25000));
    return {
      brandName: 'GiftSpace',
      zaloPhone: '0789496755',
      contactEmail: 'lead1122@giftspace.vn',
      siteDomain: 'https://giftspace.vn',
      bankId: 'MB',
      bankAccountNo: '0987654321',
      bankAccountName: 'NGUYEN TUAN',
      usdToVndRate: Number.isFinite(envRate) && envRate > 0 ? envRate : 25000,
    };
  }

  async getSettings(): Promise<SystemSettingsData> {
    const defaults = this.getDefaults();
    const rows = await this.prisma.systemSetting.findMany();
    const map = new Map<string, string>(rows.map((r) => [r.key, r.value]));

    const rawRate = map.has('usdToVndRate')
      ? Number(map.get('usdToVndRate'))
      : defaults.usdToVndRate;

    return {
      brandName: map.get('brandName') || defaults.brandName,
      zaloPhone: map.get('zaloPhone') || defaults.zaloPhone,
      contactEmail: map.get('contactEmail') || defaults.contactEmail,
      siteDomain: map.get('siteDomain') || defaults.siteDomain,
      bankId: map.get('bankId') || defaults.bankId,
      bankAccountNo: map.get('bankAccountNo') || defaults.bankAccountNo,
      bankAccountName: map.get('bankAccountName') || defaults.bankAccountName,
      usdToVndRate: Number.isFinite(rawRate) && rawRate > 0 ? rawRate : defaults.usdToVndRate,
    };
  }

  async updateSettings(dto: UpdateSettingsDto): Promise<SystemSettingsData> {
    const entries: Array<[string, string]> = [];

    if (dto.brandName !== undefined) entries.push(['brandName', dto.brandName.trim()]);
    if (dto.zaloPhone !== undefined) entries.push(['zaloPhone', dto.zaloPhone.trim()]);
    if (dto.contactEmail !== undefined) entries.push(['contactEmail', dto.contactEmail.trim()]);
    if (dto.siteDomain !== undefined) entries.push(['siteDomain', dto.siteDomain.trim()]);
    if (dto.bankId !== undefined) entries.push(['bankId', dto.bankId.trim().toUpperCase()]);
    if (dto.bankAccountNo !== undefined) entries.push(['bankAccountNo', dto.bankAccountNo.trim()]);
    if (dto.bankAccountName !== undefined) entries.push(['bankAccountName', dto.bankAccountName.trim().toUpperCase()]);
    if (dto.usdToVndRate !== undefined) entries.push(['usdToVndRate', String(Math.round(dto.usdToVndRate))]);

    if (entries.length > 0) {
      await this.prisma.$transaction(
        entries.map(([key, value]) =>
          this.prisma.systemSetting.upsert({
            where: { key },
            update: { value },
            create: { key, value },
          }),
        ),
      );
    }

    return this.getSettings();
  }
}
