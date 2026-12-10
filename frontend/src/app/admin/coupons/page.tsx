// frontend/src/app/admin/coupons/page.tsx
"use client";

import { useState, useEffect, FormEvent } from "react";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Loader2,
  Ticket,
  Percent,
  DollarSign,
  X,
  Calendar,
} from "lucide-react";
import {
  fetchCouponsAction,
  createCouponAction,
  updateCouponAction,
  toggleCouponAction,
  deleteCouponAction,
  CouponItem,
} from "@/features/coupons/actions/coupon-admin.actions";
import { useToast } from "@/features/common/store/use-toast";
import { useConfirmModal } from "@/features/common/store/use-confirm-modal";

export default function AdminCouponsPage() {
  const { showToast } = useToast();
  const { confirm } = useConfirmModal();

  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<CouponItem | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"FIXED" | "PERCENTAGE">("FIXED");
  const [discountValue, setDiscountValue] = useState("50000");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [isActive, setIsActive] = useState(true);

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const data = await fetchCouponsAction();
      setCoupons(data);
    } catch (error) {
      console.error("Lỗi tải mã giảm giá:", error);
      showToast("Không thể tải danh sách mã giảm giá.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleOpenCreate = () => {
    setEditingCoupon(null);
    setCode("");
    setDescription("");
    setDiscountType("FIXED");
    setDiscountValue("50000");
    setMaxUses("");
    setExpiresAt("");
    setIsActive(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: CouponItem) => {
    setEditingCoupon(item);
    setCode(item.code);
    setDescription(item.description || "");
    setDiscountType(item.discountType);
    setDiscountValue(String(item.discountValue));
    setMaxUses(item.maxUses ? String(item.maxUses) : "");
    setExpiresAt(item.expiresAt ? new Date(item.expiresAt).toISOString().slice(0, 10) : "");
    setIsActive(item.isActive);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const numericValue = Number(discountValue);
    if (!code.trim() || Number.isNaN(numericValue) || numericValue <= 0) {
      showToast("Vui lòng nhập mã và giá trị giảm hợp lệ.", "error");
      return;
    }

    const payload = {
      code: code.trim().toUpperCase(),
      description: description.trim() || undefined,
      discountType,
      discountValue: numericValue,
      maxUses: maxUses.trim() ? Number(maxUses) : null,
      expiresAt: expiresAt ? new Date(`${expiresAt}T23:59:59.000Z`).toISOString() : null,
      isActive,
    };

    setSubmitting(true);
    const res = editingCoupon
      ? await updateCouponAction(editingCoupon.id, payload)
      : await createCouponAction(payload);
    setSubmitting(false);

    if (!res.success) {
      showToast(res.message || "Lưu mã giảm giá thất bại.", "error");
      return;
    }

    showToast(
      editingCoupon ? "Đã cập nhật mã giảm giá thành công!" : "Đã tạo mã giảm giá mới!",
      "success",
    );
    setIsModalOpen(false);
    await loadCoupons();
  };

  const handleToggle = async (item: CouponItem) => {
    const res = await toggleCouponAction(item.id);
    if (!res.success) {
      showToast(res.message || "Không thể thay đổi trạng thái.", "error");
      return;
    }
    showToast(
      `Đã ${item.isActive ? "tạm tắt" : "kích hoạt"} mã ${item.code}.`,
      "success",
    );
    await loadCoupons();
  };

  const handleDelete = async (item: CouponItem) => {
    const isConfirmed = await confirm({
      title: "Xóa mã giảm giá",
      message: `Bạn có chắc chắn muốn xóa mã "${item.code}"? Hành động này không thể hoàn tác.`,
      confirmText: "Xóa vĩnh viễn",
      cancelText: "Hủy",
      variant: "danger",
    });

    if (!isConfirmed) return;

    const res = await deleteCouponAction(item.id);
    if (!res.success) {
      showToast(res.message || "Xóa mã giảm giá thất bại.", "error");
      return;
    }
    showToast("Đã xóa mã giảm giá thành công!", "success");
    await loadCoupons();
  };

  const filteredCoupons = coupons.filter((c) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      c.code.toLowerCase().includes(q) ||
      (c.description || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-primary">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>KHUYẾN MÃI & ƯU ĐÃI</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1c1917] dark:text-white tracking-tight">
            Mã giảm giá
          </h1>
          <p className="text-xs text-[#78716c] dark:text-[#a89fa5]">
            Tạo và quản lý mã khuyến mãi (giảm theo % hoặc số tiền cố định) áp dụng tại trang thanh toán
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="px-5 py-2.5 rounded-full bg-primary text-white text-xs font-bold hover:opacity-90 transition-opacity inline-flex items-center gap-2 shadow-md shadow-primary/25 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo mã giảm giá</span>
        </button>
      </div>

      {/* Search bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#78716c] dark:text-[#a89fa5] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo mã coupon hoặc mô tả..."
          className="w-full pl-10 pr-4 py-2.5 text-xs rounded-2xl bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] text-[#1c1917] dark:text-white placeholder:text-[#9a8c90] focus:outline-none focus:border-primary"
        />
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl overflow-hidden shadow-2xs">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2 text-xs text-[#78716c] dark:text-[#a89fa5]">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span>Đang tải danh sách mã giảm giá...</span>
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="py-16 text-center space-y-2 text-xs text-[#78716c] dark:text-[#a89fa5]">
            <Ticket className="w-8 h-8 mx-auto text-primary/40" />
            <p className="font-semibold text-[#1c1917] dark:text-white">
              Chưa có mã giảm giá nào
            </p>
            <p>Bấm &ldquo;Tạo mã giảm giá&rdquo; để khởi tạo chương trình ưu đãi đầu tiên.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#fdf2f4] dark:bg-[#140e12] text-[#78716c] dark:text-[#a89fa5] uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Mã Coupon</th>
                  <th className="px-5 py-3.5">Mức giảm</th>
                  <th className="px-5 py-3.5">Lượt dùng</th>
                  <th className="px-5 py-3.5">Hạn sử dụng</th>
                  <th className="px-5 py-3.5">Trạng thái</th>
                  <th className="px-5 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3dcdb]/70 dark:divide-[#2a1d25]">
                {filteredCoupons.map((item) => {
                  const isExpired =
                    item.expiresAt !== null && new Date(item.expiresAt) < new Date();
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#fffafa] dark:hover:bg-[#1f161c]/60 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            {item.discountType === "PERCENTAGE" ? (
                              <Percent className="w-4 h-4" />
                            ) : (
                              <DollarSign className="w-4 h-4" />
                            )}
                          </div>
                          <div>
                            <p className="font-mono font-bold text-sm text-[#1c1917] dark:text-white">
                              {item.code}
                            </p>
                            <p className="text-[11px] text-[#78716c] dark:text-[#a89fa5] line-clamp-1">
                              {item.description || "Không có mô tả"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-bold text-primary">
                        {item.discountType === "PERCENTAGE"
                          ? `-${item.discountValue}%`
                          : `-${Math.round(item.discountValue).toLocaleString("vi-VN")}đ`}
                      </td>

                      <td className="px-5 py-4 font-mono">
                        {item.usedCount} / {item.maxUses ?? "∞"}
                      </td>

                      <td className="px-5 py-4 text-[#78716c] dark:text-[#a89fa5]">
                        {item.expiresAt ? (
                          <span
                            className={`inline-flex items-center gap-1 ${
                              isExpired ? "text-red-500 dark:text-red-400 font-semibold" : ""
                            }`}
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(item.expiresAt).toLocaleDateString("vi-VN")}
                            {isExpired ? " (Hết hạn)" : ""}
                          </span>
                        ) : (
                          <span>Không giới hạn</span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggle(item)}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                            item.isActive
                              ? "bg-emerald-500/10 text-emerald-600 dark:bg-[#221a1f] dark:text-[#e6dce1] border-emerald-500/30 dark:border-[#362930] hover:bg-emerald-500/20 dark:hover:bg-[#2b2026]"
                              : "bg-gray-200/70 text-gray-600 border-gray-300 dark:bg-[#1b1418] dark:border-[#2b2026] dark:text-[#9c8e95] hover:opacity-80"
                          }`}
                        >
                          {item.isActive ? "Đang bật" : "Đang tắt"}
                        </button>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(item)}
                            className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#2f2229] dark:bg-[#1d151a] text-[#575053] dark:text-[#dfd5da] hover:text-primary hover:border-primary/40 dark:hover:bg-[#281d23] transition-colors cursor-pointer"
                            title="Chỉnh sửa"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#3d2430] dark:bg-[#22151c] text-red-500 dark:text-[#f47296] hover:bg-red-50 dark:hover:bg-[#2e1823] transition-colors cursor-pointer"
                            title="Xóa mã"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-6 shadow-2xl space-y-5 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1c1917] dark:text-white">
                {editingCoupon ? "Chỉnh sửa mã giảm giá" : "Tạo mã giảm giá mới"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-[#fdf2f4] dark:hover:bg-[#251821] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="font-semibold block">Mã Coupon *</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="VD: GIFTSPACE20"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] font-mono uppercase focus:outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block">Mô tả ngắn</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="VD: Ưu đãi thành viên mới giảm 20%"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-semibold block">Loại giảm giá</label>
                  <select
                    value={discountType}
                    onChange={(e) =>
                      setDiscountType(e.target.value as "FIXED" | "PERCENTAGE")
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
                  >
                    <option value="FIXED" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">
                      Số tiền cố định (VNĐ)
                    </option>
                    <option value="PERCENTAGE" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">
                      Phần trăm (%)
                    </option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold block">
                    Giá trị ({discountType === "PERCENTAGE" ? "%" : "VNĐ"}) *
                  </label>
                  <input
                    type="number"
                    step={discountType === "PERCENTAGE" ? "1" : "1000"}
                    min="1"
                    max={discountType === "PERCENTAGE" ? "100" : undefined}
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-semibold block">Giới hạn lượt dùng</label>
                  <input
                    type="number"
                    min="1"
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    placeholder="Để trống = Không giới hạn"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold block">Ngày hết hạn</label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-primary rounded"
                />
                <span className="font-medium">Kích hoạt mã giảm giá ngay</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#f3dcdb] dark:border-[#2a1d25]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#f3dcdb] dark:border-[#2a1d25] font-semibold hover:bg-[#fdf2f4] dark:hover:bg-[#251821] cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-primary text-white font-bold hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingCoupon ? "Lưu thay đổi" : "Tạo mã"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
