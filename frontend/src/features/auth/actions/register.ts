// src/features/auth/actions/register.ts
"use server";

import { cookies } from "next/headers";
import { AuthState, BackendLoginResponse } from "../types";

export async function registerAction(
  prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const email = (formData.get("email") as string)?.trim();
  const name = (formData.get("name") as string)?.trim();
  const password = formData.get("password") as string;
  const phone = (formData.get("phone") as string)?.trim();
  const confirmPassword = formData.get("confirmPassword") as string;

  console.log("👉 DỮ LIỆU ĐĂNG KÝ FORM:", { email, name, phone });

  // 1. Validate dữ liệu cơ bản ở client-server
  if (!email || !password || !confirmPassword) {
    return {
      success: false,
      message: "Vui lòng nhập đầy đủ các thông tin bắt buộc.",
    };
  }

  if (password !== confirmPassword) {
    return {
      success: false,
      message: "Mật khẩu xác nhận không khớp.",
    };
  }

  const baseUrl = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

  // Chuẩn bị payload khớp 100% với backend của bạn
  const payload = {
    email,
    name: name || "",
    password,
    phone: phone || "",
    confirmPassword,
  };

  try {
    console.log("👉 ĐANG GỬI PAYLOAD SANG BACKEND:", payload);

    const res = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const result: BackendLoginResponse = await res.json();
    console.log("👉 KẾT QUẢ TỪ BACKEND REGISTER:", result);

    if (!res.ok || result.status !== "success") {
      return {
        success: false,
        message: result.message || "Đăng ký không thành công. Vui lòng kiểm tra lại.",
      };
    }

    // Nếu Backend trả về token tự động đăng nhập luôn
    if (result.data?.accessToken) {
      const { accessToken, refreshToken, user } = result.data;
      const cookieStore = await cookies();

      cookieStore.set("access_token", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 15,
      });

      if (refreshToken) {
        cookieStore.set("refresh_token", refreshToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 7,
        });
      }

      return {
        success: true,
        message: `Đăng ký thành công! Xin chào ${user.name || user.email}`,
        user,
      };
    }

    return {
      success: true,
      message: "Đăng ký tài khoản thành công! Vui lòng đăng nhập.",
      user: result.data?.user,
    };
  } catch (error) {
    console.error("❌ LỖI GỌI REGISTER API:", error);
    return {
      success: false,
      message: "Không thể kết nối đến máy chủ Backend (localhost:8000).",
    };
  }
}