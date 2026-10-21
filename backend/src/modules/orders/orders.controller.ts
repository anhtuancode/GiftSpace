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
  Request
} from '@nestjs/common';
import { OrderService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { JwtAuthGuard } from '../auth/strategies/auth.guard';
import { RolesGuard } from '../../common/guard/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { OrderStatus, Role } from '@prisma/client';

@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get('my-orders')
  getMyOrders(
    @Request() req: any,
    @Query('category') category?: string,
    @Query('keyword') keyword?: string,
  ) {
    const userId = req.user.id || req.user.sub;
    return this.orderService.getMyOrders(userId, { category, keyword });
  }

  @Post()
  @Roles(Role.ADMIN)
  create(@Req() req: any, @Body() createOrderDto: CreateOrderDto) {
    const userId = req.user?.sub || req.user?.id;
    return this.orderService.create(userId, createOrderDto);
  }

  @Get()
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
  @Roles(Role.ADMIN)
  findOne(@Param('id') id: string, @Req() req: any) {
    const userId = req.user?.sub || req.user?.id;
    const userRole = req.user?.role;
    return this.orderService.findOne(id, userId, userRole);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.orderService.update(id, updateOrderDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.orderService.remove(id);
  }
}