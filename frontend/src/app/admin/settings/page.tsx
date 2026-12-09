// frontend/src/app/admin/settings/page.tsx
"use client";

import { useState, useEffect, FormEvent } from "react";
import {
  Phone,
  Mail,
  Globe,
  Save,
  Sparkles,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import {
  getSystemSettingsAction,
  updateSystemSettingsAction,
  SystemSettings,
} from "@/features/settings/actions/settings.actions";
import { useToast } from "@/features/common/store/use-toast";

export default function AdminSettingsPage() {
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<SystemSettings>({
    brandName: "GiftSpace",
    zaloPhone: "",
    contactEmail: "",
    siteDomain: "",
    bankId: "MB",
    bankAccountNo: "",
    bankAccountName: "",
    usdToVndRate: 25000,
  });

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      const data = await getSystemSettingsAction();
      if (isMounted) {
        setForm(data);
        setLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateSystemSettingsAction({
      brandName: form.brandName,
      zaloPhone: form.zaloPhone,
      contactEmail: form.contactEmail,
      siteDomain: form.siteDomain,
    });
    setSaving(false);

    if (!res.success) {
      showToast(res.message || "Không thể lưu cài đặt hệ thống.", "error");
      return;
    }

    if (res.data) {
      setForm(res.data);
    }
    showToast("Đã lưu cài đặt hệ thống vào cơ sở dữ liệu!", "success");
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-2 text-xs text-[#78716c]">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <span>Đang tải cấu hình hệ thống...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-primary">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>CẤU HÌNH HỆ THỐNG</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1c1917] dark:text-white tracking-tight">
            Cài đặt
          </h1>
          <p className="text-xs text-[#78716c]">
            Quản lý thông tin thương hiệu, số Zalo hotline và email hỗ trợ nền tảng GiftSpace
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-6 sm:p-7 shadow-2xs space-y-6 max-w-3xl text-xs"
      >
        {/* Thông tin thương hiệu & Liên hệ */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-[#1c1917] dark:text-white border-b border-[#f3dcdb] dark:border-[#2a1d25] pb-2">
            Thông tin Thương hiệu & Hỗ trợ
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-semibold block">Tên thương hiệu</label>
              <div className="relative">
                <Sparkles className="w-4 h-4 text-[#78716c] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={form.brandName}
                  onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold block">Số điện thoại Zalo hỗ trợ</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#78716c] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={form.zaloPhone}
                  onChange={(e) => setForm({ ...form, zaloPhone: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold block">Email liên hệ / nhận thông báo</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#78716c] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold block">Tên miền hiển thị nền tảng</label>
              <div className="relative">
                <Globe className="w-4 h-4 text-[#78716c] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={form.siteDomain}
                  onChange={(e) => setForm({ ...form, siteDomain: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Ghi chú đồng bộ PayOS tự động */}
        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-emerald-700 dark:text-emerald-400">
              Cổng thanh toán VietQR tự động 100% qua PayOS
            </p>
            <p className="text-[11px] text-[#78716c] leading-relaxed">
              Số tài khoản thụ hưởng, mã ngân hàng và mã QR chuyển khoản được đồng bộ trực tiếp từ kênh thanh toán của bạn tại{" "}
              <a
                href="https://my.payos.vn"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-primary hover:underline"
              >
                my.payos.vn
              </a>
              . Tiền thanh toán tự động đối soát qua Webhook và kích hoạt đơn ngay lập tức.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#f3dcdb] dark:border-[#2a1d25] flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-primary text-white font-bold hover:opacity-90 disabled:opacity-50 flex items-center gap-1.5 shadow-sm shadow-primary/20 cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? "Đang lưu..." : "Lưu thay đổi"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
