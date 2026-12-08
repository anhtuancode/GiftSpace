// src/payment/payment.controller.ts
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { GetVietQRDto } from './dto/create-payment.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/strategies/auth.guard';
import { RolesGuard } from '../../common/guard/roles.guard';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  // 1. Lấy mã VietQR cho đơn hàng đã tạo sẵn trong hệ thống
  @Post('vietqr')
  getVietQR(@Body() dto: GetVietQRDto) {
    return this.paymentService.generateVietQRForOrder(dto.orderCode);
  }

  // 2. Client polling trạng thái đơn hàng
  @Get('status/:orderCode')
  checkStatus(@Param('orderCode') orderCode: string) {
    return this.paymentService.checkOrderStatus(orderCode);
  }

  // 3. Admin xác nhận thanh toán thành công
  @Post('approve/:orderCode')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async approvePayment(
    @Param('orderCode') orderCode: string,
    @Body('adminNote') adminNote?: string,
  ) {
    return this.paymentService.approvePayment(orderCode, adminNote);
  }

  // 4. Public PayOS Webhook tự động xác nhận chuyển khoản
  @Post('webhook/payos')
  @HttpCode(HttpStatus.OK)
  async handlePayOSWebhook(@Body() payload: any) {
    return this.paymentService.handlePayOSWebhook(payload);
  }
}