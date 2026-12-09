import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

export interface OrderPaidNotificationPayload {
  orderCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  assetTitle: string;
  paidAmountVnd: number;
  transactionId?: string | null;
  providerLabel: string;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly configService: ConfigService) {}

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Gửi Email qua Resend API (nếu có RESEND_API_KEY) hoặc Nodemailer SMTP (nếu cấu hình SMTP_HOST/USER/PASS).
   * Nếu chưa cấu hình cả 2, tự động fallback ghi log để không làm gián đoạn luồng chính.
   */
  async sendEmail(to: string, subject: string, html: string): Promise<boolean> {
    const resendKey = this.configService.get<string>('RESEND_API_KEY', '').trim();
    const mailFrom = this.configService
      .get<string>('MAIL_FROM', 'GiftSpace <no-reply@giftspace.vn>')
      .trim();

    if (resendKey) {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: mailFrom,
            to: [to],
            subject,
            html,
          }),
          signal: AbortSignal.timeout(8000),
        });

        if (!res.ok) {
          const errText = await res.text();
          this.logger.warn(`Resend API error (${res.status}): ${errText}`);
          return false;
        }
        this.logger.log(`Email sent via Resend to ${to}: "${subject}"`);
        return true;
      } catch (err) {
        this.logger.warn(`Resend request failed for ${to}: ${String(err)}`);
        return false;
      }
    }

    const smtpHost = this.configService.get<string>('SMTP_HOST', '').trim();
    const smtpUser = this.configService.get<string>('SMTP_USER', '').trim();
    const smtpPass = this.configService.get<string>('SMTP_PASS', '').trim();
    const smtpPort = Number(this.configService.get<number>('SMTP_PORT', 587));

    if (smtpHost && smtpUser && smtpPass) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        });

        await transporter.sendMail({
          from: mailFrom || smtpUser,
          to,
          subject,
          html,
        });
        this.logger.log(`Email sent via SMTP to ${to}: "${subject}"`);
        return true;
      } catch (err) {
        this.logger.warn(`SMTP sendMail failed for ${to}: ${String(err)}`);
        return false;
      }
    }

    this.logger.log(
      `[Email Dry-Run] To: ${to} | Subject: "${subject}" (Chưa cấu hình RESEND_API_KEY hoặc SMTP)`,
    );
    return false;
  }

  /**
   * 1. Gửi Email đặt lại mật khẩu
   */
  async sendPasswordResetEmail(
    email: string,
    resetLink: string,
    token: string,
  ): Promise<boolean> {
    const safeLink = this.escapeHtml(resetLink);
    const safeToken = this.escapeHtml(token);
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #f3dcdb; border-radius: 16px; background: #fffafa;">
        <h2 style="color: #e11d48; margin: 0 0 12px;">GiftSpace — Khôi phục mật khẩu</h2>
        <p style="color: #44403c; font-size: 14px; line-height: 1.6;">
          Bạn vừa yêu cầu đặt lại mật khẩu tài khoản <strong>GiftSpace</strong>. Liên kết và mã xác thực dưới đây có hiệu lực trong vòng <strong>15 phút</strong>:
        </p>
        <div style="margin: 20px 0; text-align: center;">
          <a href="${safeLink}" style="display: inline-block; padding: 12px 24px; background: #e11d48; color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px;">
            Đặt lại mật khẩu ngay
          </a>
        </div>
        <p style="color: #57534e; font-size: 13px;">Hoặc sao chép mã khôi phục bên dưới:</p>
        <div style="padding: 12px; background: #ffffff; border: 1px dashed #fda4af; border-radius: 8px; font-family: monospace; font-size: 13px; word-break: break-all; color: #1c1917;">
          ${safeToken}
        </div>
        <p style="color: #78716c; font-size: 12px; margin-top: 20px;">
          Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.
        </p>
      </div>
    `;

    return this.sendEmail(email, '[GiftSpace] Đặt lại mật khẩu tài khoản', html);
  }

  /**
   * 2. Gửi Email biên nhận thanh toán thành công cho khách hàng
   */
  async sendOrderPaidReceiptEmail(
    payload: OrderPaidNotificationPayload,
  ): Promise<boolean> {
    const frontendUrl = this.configService
      .get<string>('FRONTEND_URL', 'http://localhost:3000')
      .replace(/\/+$/, '');
    const trackingUrl = `${frontendUrl}/order-tracking/${encodeURIComponent(payload.orderCode)}`;
    const formattedVnd = `${Math.round(payload.paidAmountVnd).toLocaleString('vi-VN')} VNĐ`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #f3dcdb; border-radius: 16px; background: #fffafa;">
        <h2 style="color: #16a34a; margin: 0 0 12px;">Thanh toán thành công — Đơn #${this.escapeHtml(payload.orderCode)}</h2>
        <p style="color: #44403c; font-size: 14px; line-height: 1.6;">
          Xin chào <strong>${this.escapeHtml(payload.customerName)}</strong>,<br/>
          Hệ thống <strong>GiftSpace</strong> đã xác nhận thanh toán thành công cho đơn hàng của bạn.
        </p>
        <div style="background: #ffffff; border: 1px solid #f3dcdb; border-radius: 12px; padding: 16px; margin: 16px 0; font-size: 13px; color: #1c1917;">
          <p style="margin: 6px 0;"><strong>Mã đơn hàng:</strong> #${this.escapeHtml(payload.orderCode)}</p>
          <p style="margin: 6px 0;"><strong>Sản phẩm:</strong> ${this.escapeHtml(payload.assetTitle)}</p>
          <p style="margin: 6px 0;"><strong>Số tiền đã thanh toán:</strong> ${formattedVnd}</p>
          <p style="margin: 6px 0;"><strong>Hình thức:</strong> ${this.escapeHtml(payload.providerLabel)}</p>
          ${payload.transactionId ? `<p style="margin: 6px 0;"><strong>Mã giao dịch:</strong> ${this.escapeHtml(payload.transactionId)}</p>` : ''}
        </div>
        <p style="color: #44403c; font-size: 13px; line-height: 1.6;">
          Đội ngũ kỹ thuật đang tiến hành thiết lập sản phẩm và sẽ liên hệ qua Zalo <strong>${this.escapeHtml(payload.customerPhone)}</strong> trong thời gian sớm nhất.
        </p>
        <div style="margin: 20px 0; text-align: center;">
          <a href="${this.escapeHtml(trackingUrl)}" style="display: inline-block; padding: 12px 24px; background: #e11d48; color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px;">
            Theo dõi tiến độ đơn hàng
          </a>
        </div>
      </div>
    `;

    return this.sendEmail(
      payload.customerEmail,
      `[GiftSpace] Biên nhận thanh toán đơn #${payload.orderCode}`,
      html,
    );
  }

  /**
   * 3. Gửi thông báo tức thì qua Telegram Bot API cho Admin khi có đơn thanh toán thành công
   */
  async sendAdminTelegramOrderPaidAlert(
    payload: OrderPaidNotificationPayload,
  ): Promise<boolean> {
    const botToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN', '').trim();
    const chatId = this.configService.get<string>('TELEGRAM_CHAT_ID', '').trim();

    if (!botToken || !chatId) {
      this.logger.log(
        `[Telegram Dry-Run] Đơn #${payload.orderCode} đã thanh toán ${payload.paidAmountVnd.toLocaleString('vi-VN')}đ (Chưa cấu hình TELEGRAM_BOT_TOKEN/CHAT_ID)`,
      );
      return false;
    }

    const frontendUrl = this.configService
      .get<string>('FRONTEND_URL', 'http://localhost:3000')
      .replace(/\/+$/, '');
    const formattedVnd = `${Math.round(payload.paidAmountVnd).toLocaleString('vi-VN')} VNĐ`;

    const text = [
      `🎉 <b>GIFTSPACE — ĐƠN HÀNG ĐÃ THANH TOÁN</b>`,
      ``,
      `• <b>Mã đơn:</b> #${this.escapeHtml(payload.orderCode)}`,
      `• <b>Sản phẩm:</b> ${this.escapeHtml(payload.assetTitle)}`,
      `• <b>Số tiền:</b> ${formattedVnd}`,
      `• <b>Kênh:</b> ${this.escapeHtml(payload.providerLabel)}`,
      payload.transactionId
        ? `• <b>Mã GD:</b> <code>${this.escapeHtml(payload.transactionId)}</code>`
        : null,
      ``,
      `👤 <b>Khách hàng:</b> ${this.escapeHtml(payload.customerName)}`,
      `📱 <b>SĐT Zalo:</b> ${this.escapeHtml(payload.customerPhone)}`,
      `📧 <b>Email:</b> ${this.escapeHtml(payload.customerEmail)}`,
      ``,
      `🔗 <a href="${this.escapeHtml(frontendUrl)}/admin/orders">Mở trang Quản lý Đơn hàng</a>`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(6000),
      });

      if (!res.ok) {
        const errText = await res.text();
        this.logger.warn(`Telegram API error (${res.status}): ${errText}`);
        return false;
      }

      this.logger.log(`Telegram alert sent for order #${payload.orderCode}`);
      return true;
    } catch (err) {
      this.logger.warn(`Telegram alert failed for #${payload.orderCode}: ${String(err)}`);
      return false;
    }
  }
}
