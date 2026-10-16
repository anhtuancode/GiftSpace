// frontend/src/app/admin/settings/page.tsx
"use client";

import { Settings, Phone, Mail, Globe, Save } from "lucide-react";

export default function AdminSettingsPage() {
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
            Quản lý thông tin liên hệ Zalo hotline, email nhận đơn hàng và cấu hình chung
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-6 sm:p-7 shadow-2xs space-y-5 max-w-2xl text-xs">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="font-semibold block">Số điện thoại Zalo nhận yêu cầu hỗ trợ</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#78716c] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                defaultValue="0789496755"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold block">Email nhận thông báo đơn hàng mới</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#78716c] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                defaultValue="lead1122@giftspace.vn"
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
                defaultValue="https://gifthub.vn"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#f3dcdb] dark:border-[#2a1d25] flex justify-end">
          <button
            type="button"
            onClick={() => alert("Đã lưu cài đặt hệ thống thành công!")}
            className="px-6 py-2.5 rounded-full bg-primary text-white font-bold hover:opacity-90 flex items-center gap-1.5 shadow-sm shadow-primary/20 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Lưu thay đổi</span>
          </button>
        </div>
      </div>
    </div>
  );
}