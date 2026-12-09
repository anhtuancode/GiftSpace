// src/app/auth/callback/route.ts
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const RAW_BASE_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  "http://localhost:8000/api/v1";

const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  const origin = request.nextUrl.origin;

  if (error || !code) {
    console.error("❌ OAuth callback thất bại hoặc không có mã code:", error);
    return NextResponse.redirect(`${origin}/?auth_error=oauth_failed`);
  }

  try {
    // Đổi one-time authCode lấy cặp token qua Backend API
    const res = await fetch(`${BASE_URL}/auth/oauth/exchange`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code }),
      cache: "no-store",
    });

    if (!res.ok) {
      console.error(`❌ Đổi OAuth code thất bại (HTTP ${res.status})`);
      return NextResponse.redirect(`${origin}/?auth_error=oauth_exchange_failed`);
    }

    const json = await res.json();
    const payload = json?.data ?? json;
    const accessToken = payload?.accessToken ?? payload?.tokens?.accessToken;
    const refreshToken = payload?.refreshToken ?? payload?.tokens?.refreshToken;
    const userRole = payload?.user?.role;

    if (!accessToken) {
      console.error("❌ Backend không trả về accessToken khi đổi OAuth code");
      return NextResponse.redirect(`${origin}/?auth_error=oauth_failed`);
    }

    const cookieStore = await cookies();

    // 1. Lưu Access Token trong HTTP-only Cookie
    cookieStore.set("access_token", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 15, // 15 phút
    });

    // 2. Lưu Refresh Token trong HTTP-only Cookie nếu có
    if (refreshToken) {
      cookieStore.set("refresh_token", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 7 ngày
      });
    }

    // 3. Nếu là ADMIN -> vào thẳng /admin, ngược lại về trang chủ
    const redirectPath = userRole === "ADMIN" ? "/admin" : "/";
    return NextResponse.redirect(`${origin}${redirectPath}`);
  } catch (err) {
    console.error("❌ Lỗi kết nối khi đổi OAuth code:", err);
    return NextResponse.redirect(`${origin}/?auth_error=oauth_failed`);
  }
}
