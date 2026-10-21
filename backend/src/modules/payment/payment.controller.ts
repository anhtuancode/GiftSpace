// backend/src/modules/payment/payment.controller.ts
import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { JwtAuthGuard } from '../auth/strategies/auth.guard';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  // 1. Tạo Link thanh toán VietQR (Cần login)
  @UseGuards(JwtAuthGuard)
  @Post(':orderId/create-vietqr')
  createPaymentLink(@Param('orderId') orderId: string, @Request() req: any) {
    const userId = req.user.id || req.user.sub;
    return this.paymentService.createPaymentLink(orderId, userId);
  }

  // 2. Tra cứu trạng thái thanh toán để Frontend Polling
  @UseGuards(JwtAuthGuard)
  @Get(':orderId/status')
  checkStatus(@Param('orderId') orderId: string, @Request() req: any) {
    const userId = req.user.id || req.user.sub;
    return this.paymentService.checkOrderStatus(orderId, userId);
  }

  // 3. Webhook nhận tin từ payOS (PUBLIC - Không được dùng JwtAuthGuard)
  @Post('payos-webhook')
  @HttpCode(HttpStatus.OK)
  handlePayOSWebhook(@Body() webhookBody: any) {
    return this.paymentService.handleWebhook(webhookBody);
  }
}