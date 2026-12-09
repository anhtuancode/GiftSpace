// src/payment/payment.controller.ts
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { GetVietQRDto } from './dto/create-payment.dto';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  // 1. Lấy mã VietQR động từ PayOS cho phiên thanh toán của đơn hàng
  @Post('vietqr')
  getVietQR(@Body() dto: GetVietQRDto) {
    return this.paymentService.generateVietQRForOrder(dto.orderCode);
  }

  // 2. Client polling trạng thái đơn hàng (tự động đồng bộ PayOS 2.5s/lần)
  @Get('status/:orderCode')
  checkStatus(@Param('orderCode') orderCode: string) {
    return this.paymentService.checkOrderStatus(orderCode);
  }

  // 3. Public PayOS Webhook tự động xác nhận chuyển khoản
  @Post('webhook/payos')
  @HttpCode(HttpStatus.OK)
  async handlePayOSWebhook(@Body() payload: any) {
    return this.paymentService.handlePayOSWebhook(payload);
  }
}
