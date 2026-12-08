// frontend/src/features/auth/actions/password-reset.ts
"use server";

const RAW_BASE_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  "http://localhost:8000/api/v1";

const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

export async function forgotPasswordAction(email: string) {
  try {
    const res = await fetch(`${BASE_URL}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() }),
      cache: "no-store",
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: Array.isArray(json?.message)
          ? json.message[0]
          : json?.message || "Không thể gửi yêu cầu đặt lại mật khẩu.",
      };
    }

    const data = json?.data ?? json;
    return {
      success: true,
      message: data?.message || "Đã gửi hướng dẫn đặt lại mật khẩu.",
      devResetToken: data?.devResetToken as string | undefined,
    };
  } catch (error) {
    console.error("Lỗi forgotPasswordAction:", error);
    return { success: false, message: "Lỗi kết nối máy chủ." };
  }
}

export async function resetPasswordAction(payload: {
  token: string;
  newPassword: string;
  confirmPassword: string;
}) {
  try {
    const res = await fetch(`${BASE_URL}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: Array.isArray(json?.message)
          ? json.message[0]
          : json?.message || "Đặt lại mật khẩu thất bại.",
      };
    }

    const data = json?.data ?? json;
    return {
      success: true,
      message: data?.message || "Đặt lại mật khẩu thành công!",
    };
  } catch (error) {
    console.error("Lỗi resetPasswordAction:", error);
    return { success: false, message: "Lỗi kết nối máy chủ." };
  }
}
