import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Request, Response } from 'express';

function sanitizeBigInt(value: unknown): unknown {
  if (typeof value === 'bigint') {
    const num = Number(value);
    return Number.isSafeInteger(num) ? num : value.toString();
  }
  if (value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  if (value instanceof Date) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeBigInt(item));
  }
  // Giữ nguyên các đối tượng có custom toJSON (như Prisma Decimal)
  if (typeof (value as { toJSON?: unknown }).toJSON === 'function') {
    return value;
  }
  const result: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    result[k] = sanitizeBigInt(v);
  }
  return result;
}

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();
    const statusCode = res.statusCode;

    // Lấy full URL của API giống hệt bên Exception Filter
    const fullPath = `${req.protocol}://${req.get('host')}${req.originalUrl}`;

    // Lấy link Swagger
    const baseUrl = `${req.protocol}://${req.get('host')}/api/docs`;
    const methodName = context.getHandler().name;
    const controllerName = context.getClass().name;
    const tag = controllerName.replace('Controller', '');
    const docUrl = `${baseUrl}#/${tag}/${controllerName}_${methodName}`;

    const datetime = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

    return next.handle().pipe(
      map((data) => ({
        status: 'success',
        statusCode,
        method: req.method,
        path: fullPath,
        data: sanitizeBigInt(data),
        doc: docUrl,
        datetime,
      })),
    );
  }
}