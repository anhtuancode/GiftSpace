#!/usr/bin/env node
/**
 * Script giả lập PayOS Webhook kèm chữ ký HMAC-SHA256 hợp lệ để test local.
 *
 * Cách dùng:
 *   node scripts/test-payos-webhook.js --orderCode=GH-8821 --amount=1225000
 *   node scripts/test-payos-webhook.js --payosOrderCode=987654321123 --orderCode=GH-8821 --amount=1225000
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// 1. Đọc biến môi trường từ backend/.env
function loadEnv(envPath) {
  const env = {};
  if (!fs.existsSync(envPath)) return env;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const rawVal = trimmed.slice(eqIndex + 1).trim();
    env[key] = rawVal.replace(/^["']|["']$/g, '');
  }
  return env;
}

// 2. Parse tham số CLI (--key=value)
function parseArgs(argv) {
  const args = {};
  for (const arg of argv.slice(2)) {
    if (!arg.startsWith('--')) continue;
    const [key, ...rest] = arg.slice(2).split('=');
    args[key] = rest.join('=');
  }
  return args;
}

// 3. Ký checksum HMAC-SHA256 đúng chuẩn PayOS SDK v2
function createPayOSSignature(data, checksumKey) {
  const sortedKeys = Object.keys(data).sort();
  const queryStr = sortedKeys
    .map((key) => {
      const val = data[key];
      if (val === null || val === undefined || val === 'null' || val === 'undefined') {
        return `${key}=`;
      }
      if (typeof val === 'object') {
        return `${key}=${JSON.stringify(val)}`;
      }
      return `${key}=${val}`;
    })
    .join('&');

  return crypto.createHmac('sha256', checksumKey).update(queryStr).digest('hex');
}

async function main() {
  const env = loadEnv(path.resolve(__dirname, '../.env'));
  const args = parseArgs(process.argv);

  const checksumKey = process.env.PAYOS_CHECKSUM_KEY || env.PAYOS_CHECKSUM_KEY;
  if (!checksumKey) {
    console.error('❌ Không tìm thấy PAYOS_CHECKSUM_KEY trong backend/.env hoặc biến môi trường.');
    process.exit(1);
  }

  const port = env.PORT || '8000';
  const apiPrefix = env.API_PREFIX || 'api/v1';
  const targetUrl = args.url || `http://localhost:${port}/${apiPrefix}/payment/webhook/payos`;

  const orderCodeLabel = args.orderCode || 'GH-8821';
  const payosOrderCode = Number(args.payosOrderCode || Date.now().toString().slice(-9));
  const amount = Number(args.amount || 1225000);
  const reference = args.reference || `FT${Date.now()}`;

  const data = {
    accountNumber: '0987654321',
    amount,
    code: '00',
    currency: 'VND',
    desc: 'success',
    description: `GiftSpace ${orderCodeLabel}`,
    orderCode: payosOrderCode,
    paymentLinkId: `local-test-${payosOrderCode}`,
    reference,
    transactionDateTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
  };

  const signature = createPayOSSignature(data, checksumKey);
  const webhookPayload = {
    code: '00',
    desc: 'success',
    success: true,
    data,
    signature,
  };

  console.log('🚀 Sending signed PayOS webhook to:', targetUrl);
  console.log('📦 Payload:', JSON.stringify(webhookPayload, null, 2));

  try {
    const res = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(webhookPayload),
    });

    const text = await res.text();
    console.log(`\n✅ HTTP Status: ${res.status}`);
    try {
      console.log('📨 Response:', JSON.stringify(JSON.parse(text), null, 2));
    } catch {
      console.log('📨 Response:', text);
    }
  } catch (err) {
    console.error('❌ Lỗi khi gửi request (hãy đảm bảo backend đang chạy):', err.message);
    process.exit(1);
  }
}

main();
