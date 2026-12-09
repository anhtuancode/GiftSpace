import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  Req,
  Request,
  NotFoundException
} from '@nestjs/common';
import { OrderService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { JwtAuthGuard } from '../auth/strategies/auth.guard';
import { RolesGuard } from '../../common/guard/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { OrderStatus, Role } from '@prisma/client';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) { }

  @Get('my-orders')
  @UseGuards(JwtAuthGuard)
  getMyOrders(
    @Request() req: any,
    @Query('category') category?: string,
    @Query('keyword') keyword?: string,
  ) {
    const userId = req.user.id || req.user.sub;
    return this.orderService.getMyOrders(userId, { category, keyword });
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @CurrentUser('id') userId: string,
    @Body() createOrderDto: CreateOrderDto,
  ) {
    return this.orderService.create(userId, createOrderDto);
  }

  @Post(':orderCode/cancel-pending')
  @UseGuards(JwtAuthGuard)
  cancelPendingOrder(
    @Param('orderCode') orderCode: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.orderService.cancelPendingOrder(orderCode, userId);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findAll(
    @Req() req: any,
    @Query('status') status?: OrderStatus,
    @Query('search') search?: string,
  ) {
    const userId = req.user?.sub || req.user?.id;
    const userRole = req.user?.role;
    return this.orderService.findAll(userId, userRole, status, search);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findOne(@Param('id') id: string, @Req() req: any) {
    const userId = req.user?.sub || req.user?.id;
    const userRole = req.user?.role;
    return this.orderService.findOne(id, userId, userRole);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.orderService.update(id, updateOrderDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.orderService.remove(id);
  }

  @Get('tracking/:orderCode')
  async getOrderTracking(@Param('orderCode') orderCode: string) {
    const order = await this.orderService.findByOrderCode(orderCode);
    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng #${orderCode}`);
    }
    const cleanedAdminNote = order.adminNote
      ? order.adminNote
          .split(/\r?\n/)
          .filter(
            (line) =>
              !line.trim().startsWith('[PayOS') &&
              !line.trim().startsWith('[Hệ thống]') &&
              !line.trim().startsWith('[Khách hàng]'),
          )
          .join('\n')
          .trim() || null
      : null;

    return {
      orderCode: order.orderCode,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      status: order.status,
      totalAmount: order.totalAmount,
      paidAt: order.paidAt,
      transactionId: order.transactionId,
      resultUrl: order.resultUrl,
      adminNote: cleanedAdminNote,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      asset: {
        title: order.asset.title,
        thumbnailUrl: order.asset.thumbnailUrl,
      },
    };
  }
}