// frontend/src/app/admin/orders/page.tsx
"use client";

import { useState, useEffect, FormEvent } from "react";
import {
  Phone,
  Mail,
  Trash2,
  Edit3,
  Loader2,
  ShoppingBag,
  ExternalLink,
  X,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  fetchOrdersAction,
  updateOrderAction,
  deleteOrderAction,
  OrderItem,
} from "@/features/orders/actions/order-admin.actions";
import { useToast } from "@/features/common/store/use-toast";
import { useConfirmModal } from "@/features/common/store/use-confirm-modal";

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  CONTACTED: {
    label: "1. Đã thanh toán (Chờ liên hệ)",
    className: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30 dark:bg-[#2a1720] dark:text-[#f47296] dark:border-[#4d2436]",
  },
  IN_PROGRESS: {
    label: "2. Đang thiết lập (Setup)",
    className: "bg-primary/10 text-primary border-primary/30 dark:bg-[#2e1621] dark:text-[#ff5c8d] dark:border-[#592338]",
  },
  COMPLETED: {
    label: "3. Đã hoàn thành",
    className: "bg-blue-500/10 text-blue-600 border-blue-500/30 dark:bg-[#221a1f] dark:text-[#e6dce1] dark:border-[#362930]",
  },
  CANCELLED: {
    label: "Đã hủy",
    className: "bg-gray-200 text-gray-600 border-gray-300 dark:bg-[#1e171b] dark:text-[#9c8e95] dark:border-[#2d2228]",
  },
};

type FilterStatus = "ALL" | "CONTACTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const { confirm } = useConfirmModal();

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("ALL");

  // State Modal chỉnh sửa bàn giao
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<OrderItem | null>(null);

  // Form states sửa đơn (chỉ cho phép cập nhật tiến độ & link bàn giao sau khi PayOS xác nhận tiền)
  const [status, setStatus] = useState<OrderItem["status"]>("CONTACTED");
  const [adminNote, setAdminNote] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await fetchOrdersAction();
      setOrders(data);
    } catch (error) {
      console.error("Lỗi tải đơn hàng:", error);
      showToast("Không thể tải danh sách đơn hàng.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const cleanInternalNote = (note?: string | null) =>
    (note || "")
      .split(/\r?\n/)
      .filter(
        (line) =>
          !line.trim().startsWith("[PayOS") &&
          !line.trim().startsWith("[Hệ thống]") &&
          !line.trim().startsWith("[Khách hàng]"),
      )
      .join("\n")
      .trim();

  const handleOpenEdit = (order: OrderItem) => {
    setEditingOrder(order);
    setStatus(order.status === "NEW_REQUEST" ? "CONTACTED" : order.status);
    setAdminNote(cleanInternalNote(order.adminNote));
    setResultUrl(order.resultUrl || "");
    setIsEditModalOpen(true);
  };

  // 1. Lưu thay đổi đơn hàng (tiến độ setup & link bàn giao)
  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;

    setSubmitting(true);
    const res = await updateOrderAction(editingOrder.id, {
      status,
      adminNote: adminNote.trim() || undefined,
      resultUrl: resultUrl.trim() || undefined,
    });
    setSubmitting(false);

    if (!res.success) {
      showToast(res.message || "Cập nhật đơn hàng thất bại.", "error");
      return;
    }

    showToast("Đã cập nhật tiến độ đơn hàng thành công!", "success");
    setIsEditModalOpen(false);
    await loadOrders();
  };

  // 2. Đổi nhanh trạng thái bàn giao trên dropdown
  const handleQuickStatusChange = async (id: string, newStatus: string) => {
    const res = await updateOrderAction(id, { status: newStatus });
    if (!res.success) {
      showToast(res.message || "Không thể cập nhật trạng thái.", "error");
      return;
    }
    showToast("Đã cập nhật trạng thái xử lý!", "success");
    await loadOrders();
  };

  // 3. Xóa đơn hàng
  const handleDelete = async (order: OrderItem) => {
    const isConfirmed = await confirm({
      title: "Xóa phiếu đơn hàng",
      message: `Bạn có chắc chắn muốn xóa đơn hàng #${order.orderCode} của "${order.customerName}"? Hành động này không thể hoàn tác.`,
      confirmText: "Xóa đơn hàng",
      cancelText: "Hủy bỏ",
      variant: "danger",
    });

    if (!isConfirmed) return;

    const res = await deleteOrderAction(order.id);
    if (!res.success) {
      showToast(res.message || "Xóa đơn hàng thất bại.", "error");
      return;
    }

    showToast("Đã xóa đơn hàng thành công!", "success");
    await loadOrders();
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.orderCode.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.customerPhone.includes(search);

    const matchesStatus = statusFilter === "ALL" || o.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* 1. Tiêu đề trang */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-primary">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>XỬ LÝ DỊCH VỤ TRỌN GÓI</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1c1917] dark:text-white tracking-tight">
            Đơn hàng đã thanh toán
          </h1>
          <p className="text-xs text-[#78716c] dark:text-[#a89fa5]">
            Quản lý các đơn hàng đã thanh toán, liên hệ Zalo và bàn giao link thành phẩm
          </p>
        </div>
      </div>

      {/* 2. Thanh tìm kiếm & Tabs lọc trạng thái */}
      <div className="bg-white dark:bg-[#181216] p-4 rounded-3xl border border-[#f3dcdb] dark:border-[#2a1d24] shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative w-full md:max-w-md">
            <Search className="w-3.5 h-3.5 text-[#9a8c90] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo mã đơn, tên khách hoặc số điện thoại..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-full bg-[#fffafa] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] text-[#1c1917] dark:text-white placeholder:text-[#9a8c90] focus:outline-none focus:border-primary"
            />
          </div>

          <span className="text-xs text-[#78716c] dark:text-[#a89fa5] whitespace-nowrap self-end md:self-center">
            Hiển thị: <strong className="text-[#1c1917] dark:text-white">{filteredOrders.length}</strong> / {orders.length} đơn đã thanh toán
          </span>
        </div>

        {/* Lọc theo Tab (chỉ các trạng thái sau khi đã nhận tiền) */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 border-t border-[#f3dcdb]/60 dark:border-[#2a1d24]">
          {(
            [
              { label: "Tất cả", value: "ALL" },
              { label: "Đã thanh toán", value: "CONTACTED" },
              { label: "Đang setup", value: "IN_PROGRESS" },
              { label: "Hoàn tất", value: "COMPLETED" },
              { label: "Đã hủy", value: "CANCELLED" },
            ] as const
          ).map((tab) => {
            const isActive = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`px-3 py-1 text-xs rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? "bg-primary dark:bg-[#281921] dark:border dark:border-[#452635] text-white font-bold"
                    : "bg-[#fffafa] dark:bg-[#140e12] border border-[#f3dcdb] dark:border-[#2a1d24] text-[#78716c] dark:text-[#b6aab0] hover:text-[#1c1917] dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Bảng / Danh sách đơn hàng */}
      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d24] rounded-3xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#f3dcdb] dark:border-[#2a1d24] pb-4">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-primary" />
            <span>Danh sách đơn hàng</span>
          </h2>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-2 text-[#78716c] dark:text-[#a89fa5]">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span className="text-xs">Đang đồng bộ dữ liệu đơn hàng...</span>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#78716c] dark:text-[#a89fa5]">
            Chưa có đơn hàng nào đã thanh toán phù hợp với bộ lọc.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const statusCfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.CONTACTED;

              return (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl bg-[#fffafa] dark:bg-[#140e12] border border-[#f3dcdb] dark:border-[#2a1d24] flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {/* Dropdown cập nhật nhanh tiến độ bàn giao */}
                      <select
                        value={order.status}
                        onChange={(e) => handleQuickStatusChange(order.id, e.target.value)}
                        className={`px-3 py-1 rounded-full font-bold text-[10px] border focus:outline-none cursor-pointer ${statusCfg.className}`}
                      >
                        <option value="CONTACTED" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">
                          1. Đã thanh toán (Chờ liên hệ)
                        </option>
                        <option value="IN_PROGRESS" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">
                          2. Đang thiết lập (Setup)
                        </option>
                        <option value="COMPLETED" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">
                          3. Đã hoàn thành
                        </option>
                        <option value="CANCELLED" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">
                          Đã hủy
                        </option>
                      </select>

                      <span className="font-mono font-bold text-primary">#{order.orderCode}</span>
                      <span className="font-bold text-sm text-[#1c1917] dark:text-white">
                        {order.customerName}
                      </span>
                      <span className="text-[#78716c] dark:text-[#a89fa5]">
                        ({new Date(order.paidAt || order.createdAt).toLocaleString("vi-VN")})
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-[#78716c] dark:text-[#a89fa5]">
                        Mẫu sản phẩm:{" "}
                        <strong className="text-[#1c1917] dark:text-white">
                          {order.asset?.title || "Template tùy chỉnh"}
                        </strong>{" "}
                        —{" "}
                        <span className="font-bold text-primary">
                          {Math.round(Number(order.totalAmount || 0)).toLocaleString("vi-VN")}đ
                        </span>
                      </p>

                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 dark:bg-[#24181f] dark:text-[#e9a3b6] dark:border-[#3d2531] text-[10px] font-bold">
                        <ShieldCheck className="w-3 h-3" />
                        <span>
                          Đã thanh toán
                          {order.transactionId ? ` • GD: ${order.transactionId}` : ""}
                        </span>
                      </span>
                    </div>

                    {/* Ghi chú của khách */}
                    {order.customerNote && (
                      <p className="text-[#78716c] dark:text-[#a89fa5] italic bg-white dark:bg-[#181216] p-2.5 rounded-xl border border-[#f3dcdb] dark:border-[#2a1d25]">
                        💬 Yêu cầu khách: &quot;{order.customerNote}&quot;
                      </p>
                    )}

                    {/* Ghi chú của Admin */}
                    {cleanInternalNote(order.adminNote) && (
                      <p className="text-amber-800 dark:text-amber-300 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20 whitespace-pre-line">
                        📌 Ghi chú: {cleanInternalNote(order.adminNote)}
                      </p>
                    )}

                    {/* Link bàn giao sản phẩm */}
                    {order.resultUrl && (
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">🌐 Link bàn giao:</span>
                        <a
                          href={order.resultUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-primary hover:underline font-mono inline-flex items-center gap-1"
                        >
                          <span>{order.resultUrl}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Cụm nút thao tác (chỉ còn liên hệ, bàn giao và xóa — không còn xác nhận nhận tiền thủ công) */}
                  <div className="flex items-center gap-2 flex-wrap shrink-0">
                    <a
                      href={`https://zalo.me/${order.customerPhone}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:opacity-95 flex items-center gap-1.5 shadow-xs"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Zalo ({order.customerPhone})</span>
                    </a>

                    <a
                      href={`mailto:${order.customerEmail}`}
                      className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#2f2229] dark:bg-[#1d151a] hover:bg-[#fff5f5] dark:hover:bg-[#281d23] text-[#575053] dark:text-[#dfd5da] transition-colors"
                      title="Gửi Email"
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleOpenEdit(order)}
                      className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#2f2229] dark:bg-[#1d151a] hover:bg-[#fff5f5] dark:hover:bg-[#281d23] text-[#575053] dark:text-[#dfd5da] cursor-pointer inline-flex items-center gap-1 transition-colors"
                      title="Cập nhật tiến độ & link bàn giao"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Bàn giao</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(order)}
                      className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#3d2430] dark:bg-[#22151c] hover:bg-red-50 dark:hover:bg-[#2e1823] text-red-500 dark:text-[#f47296] cursor-pointer inline-flex items-center gap-1 transition-colors"
                      title="Xóa đơn hàng"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Modal cập nhật tiến độ & bàn giao đơn hàng */}
      {isEditModalOpen && editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="fixed inset-0" onClick={() => setIsEditModalOpen(false)} />

          <div className="relative w-full max-w-lg bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-6 shadow-2xl z-10 space-y-4 text-xs text-[#1c1917] dark:text-white animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#f3dcdb] dark:border-[#2a1d25] pb-3">
              <div>
                <h3 className="font-bold text-sm">
                  Cập nhật đơn hàng:{" "}
                  <span className="font-mono text-primary">#{editingOrder.orderCode}</span>
                </h3>
                <p className="text-[11px] text-[#78716c] dark:text-[#a89fa5]">
                  Khách hàng: {editingOrder.customerName} • Đã thanh toán{" "}
                  <strong className="text-emerald-600 dark:text-emerald-400">
                    {Math.round(Number(editingOrder.totalAmount || 0)).toLocaleString("vi-VN")}đ
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#241b21] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div>
                <label className="font-semibold block mb-1">Trạng thái bàn giao</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as OrderItem["status"])}
                  className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary font-bold text-primary"
                >
                  <option value="CONTACTED" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">
                    1. Đã thanh toán (Chờ liên hệ)
                  </option>
                  <option value="IN_PROGRESS" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">
                    2. Đang thiết lập (Setup)
                  </option>
                  <option value="COMPLETED" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">
                    3. Đã hoàn thành
                  </option>
                  <option value="CANCELLED" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">
                    Đã hủy
                  </option>
                </select>
              </div>

              <div>
                <label className="font-semibold block mb-1">
                  Link bàn giao sản phẩm hoàn thiện (Result URL)
                </label>
                <input
                  type="url"
                  value={resultUrl}
                  onChange={(e) => setResultUrl(e.target.value)}
                  placeholder="https://khachhang.giftspace.vn hoặc link Drive bàn giao..."
                  className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Ghi chú quản trị (Admin Note)</label>
                <textarea
                  rows={3}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Ví dụ: Đã trao đổi yêu cầu custom màu qua Zalo..."
                  className="w-full p-2.5 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#f3dcdb] dark:border-[#2a1d25]">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#f3dcdb] dark:border-[#2a1d25] font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-primary text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Lưu thay đổi</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
