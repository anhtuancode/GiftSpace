// backend/src/modules/assets/assets.controller.ts
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Request
} from '@nestjs/common';
import { AssetsService } from './assets.service';
import { QueryAssetDto } from './dto/query-asset.dto';
import { CreateAssetDto } from './dto/create-asset.dto';
import { JwtAuthGuard } from '../auth/strategies/auth.guard';
import { RolesGuard } from '../../common/guard/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) { }

  @Get()
  findAll(@Query() query: QueryAssetDto) {
    return this.assetsService.findAll(query);
  }

  // Các route tĩnh phải đặt TRƯỚC route động :idOrSlug để tránh route shadowing
  @Get('demo-check')
  checkDemoEmbeddable(@Query('url') url: string) {
    return this.assetsService.checkDemoEmbeddable(url);
  }

  @UseGuards(JwtAuthGuard)
  @Get('views/recent')
  getRecentViews(@Request() req: any) {
    const userId = req.user.id || req.user.sub;
    return this.assetsService.getRecentViews(userId);
  }

  // Xóa lịch sử xem: DELETE /assets/views/recent
  @UseGuards(JwtAuthGuard)
  @Delete('views/recent')
  clearRecentViews(@Request() req: any) {
    const userId = req.user.id || req.user.sub;
    return this.assetsService.clearRecentViews(userId);
  }

  // Bộ sưu tập đã lưu: GET /assets/saved
  @UseGuards(JwtAuthGuard)
  @Get('saved')
  getSavedAssets(@Request() req: any) {
    const userId = req.user.id || req.user.sub;
    return this.assetsService.getSavedAssets(userId);
  }

  @Get(':idOrSlug')
  findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.assetsService.findOne(idOrSlug);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() createAssetDto: CreateAssetDto) {
    return this.assetsService.create(createAssetDto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() updateAssetDto: Partial<CreateAssetDto>) {
    return this.assetsService.update(id, updateAssetDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.assetsService.remove(id);
  }

  // Ghi nhận lượt xem: POST /assets/:id/view
  @UseGuards(JwtAuthGuard)
  @Post(':id/view')
  recordView(@Request() req: any, @Param('id') assetId: string) {
    const userId = req.user.id || req.user.sub;
    return this.assetsService.recordView(userId, assetId);
  }

  // Toggle lưu sản phẩm: POST /assets/:id/save
  @UseGuards(JwtAuthGuard)
  @Post(':id/save')
  toggleSave(@Request() req: any, @Param('id') assetId: string) {
    const userId = req.user.id || req.user.sub;
    return this.assetsService.toggleSaveAsset(userId, assetId);
  }
}