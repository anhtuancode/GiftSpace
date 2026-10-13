// src/app/auth/callback/route.ts
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const accessToken = searchParams.get("accessToken");
  const refreshToken = searchParams.get("refreshToken");
  const error = searchParams.get("error");

  const origin = request.nextUrl.origin;

  if (error || !accessToken) {
    console.error("❌ OAuth callback thất bại hoặc không có accessToken:", error);
    return NextResponse.redirect(`${origin}/?auth_error=oauth_failed`);
  }

  const cookieStore = await cookies();

  // 1. Lưu Access Token
  cookieStore.set("access_token", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 15, // 15 phút
  });

  // 2. Lưu Refresh Token nếu có
  if (refreshToken) {
    cookieStore.set("refresh_token", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 ngày
    });
  }

  console.log("✅ Lưu cookie OAuth thành công! Đang chuyển hướng về trang chủ...");

  // 3. Điều hướng về trang chủ
  return NextResponse.redirect(`${origin}/`);
}