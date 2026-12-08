// frontend/src/lib/next-error.ts
/**
 * Rethrow các lỗi nội bộ của Next.js 16 (PPR / Cache Components / Redirect / NotFound)
 * để các khối try/catch trong Server Actions & RSC không vô tình nuốt lỗi hệ thống.
 */
export function rethrowIfNextInternalError(error: unknown): void {
  if (typeof error === "object" && error !== null && "digest" in error) {
    const digest = String((error as { digest?: unknown }).digest ?? "");
    if (
      digest === "HANGING_PROMISE_REJECTION" ||
      digest.startsWith("NEXT_REDIRECT") ||
      digest.startsWith("NEXT_NOT_FOUND") ||
      digest === "DYNAMIC_SERVER_USAGE"
    ) {
      throw error;
    }
  }
}
