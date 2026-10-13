export function initiateOAuth(provider: "google" | "github") {
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8000/api/v1";
  // Khi bấm nút, trình duyệt sẽ nhảy thẳng sang backend NestJS để mở trang đăng nhập Google/GitHub:
  window.location.href = `${baseUrl}/auth/${provider}`;
}