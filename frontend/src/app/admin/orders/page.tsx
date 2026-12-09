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
  CheckCircle2,
  CheckCheck,
} from "lucide-react";
import {
  fetchOrdersAction,
  updateOrderAction,
  deleteOrderAction,
  approveOrderPaymentAction,
  OrderItem,
} from "@/features/orders/actions/order-admin.actions";
import { useToast } from "@/features/common/store/use-toast";
import { useConfirmModal } from "@/features/common/store/use-confirm-modal";

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  NEW_REQUEST: {
    label: "1. Mới yêu cầu",
    className: "bg-blue-500/10 text-blue-600 border-blue-500/30",
  },
  CONTACTED: {
    label: "2. Đã xác nhận / Zalo",
    className: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  },
  IN_PROGRESS: {
    label: "3. Đang thiết lập (Setup)",
    className: "bg-primary/10 text-primary border-primary/30",
  },
  COMPLETED: {
    label: "4. Đã hoàn thành",
    className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  },
  CANCELLED: {
    label: "Đã hủy",
    className: "bg-gray-200 text-gray-600 border-gray-300 dark:bg-neutral-800 dark:text-neutral-400",
  },
};

type FilterStatus = "ALL" | OrderItem["status"];

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const { confirm } = useConfirmModal();

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("ALL");

  // State Modal chỉnh sửa
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<OrderItem | null>(null);

  // Form states sửa đơn
  const [status, setStatus] = useState<OrderItem["status"]>("NEW_REQUEST");
  const [totalAmount, setTotalAmount] = useState<string>("0");
  const [adminNote, setAdminNote] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [approvingCode, setApprovingCode] = useState<string | null>(null);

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

  const handleOpenEdit = (order: OrderItem) => {
    setEditingOrder(order);
    setStatus(order.status);
    setTotalAmount(String(order.totalAmount || "0"));
    setAdminNote(order.adminNote || "");
    setResultUrl(order.resultUrl || "");
    setIsEditModalOpen(true);
  };

  // 1. Lưu thay đổi đơn hàng
  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;

    setSubmitting(true);
    const res = await updateOrderAction(editingOrder.id, {
      status,
      totalAmount: Number(totalAmount),
      adminNote: adminNote.trim() || undefined,
      resultUrl: resultUrl.trim() || undefined,
    });
    setSubmitting(false);

    if (!res.success) {
      showToast(res.message || "Cập nhật đơn hàng thất bại.", "error");
      return;
    }

    showToast("Đã cập nhật đơn hàng thành công!", "success");
    setIsEditModalOpen(false);
    await loadOrders();
  };

  // 2. Đổi nhanh trạng thái trên dropdown
  const handleQuickStatusChange = async (id: string, newStatus: string) => {
    const res = await updateOrderAction(id, { status: newStatus });
    if (!res.success) {
      showToast(res.message || "Không thể cập nhật trạng thái.", "error");
      return;
    }
    showToast("Đã cập nhật trạng thái đơn hàng!", "success");
    await loadOrders();
  };

  // 3. Phê duyệt nhận tiền nhanh (Kích hoạt Client Polling nhảy trang)
  const handleApprovePayment = async (order: OrderItem) => {
    const isConfirmed = await confirm({
      title: "Xác nhận đã nhận thanh toán",
      message: `Bạn xác nhận đã nhận đủ tiền cho đơn hàng #${order.orderCode} từ khách ${order.customerName}? Màn hình khách hàng sẽ tự động chuyển sang trang Hoàn tất.`,
      confirmText: "Xác nhận nhận tiền",
      cancelText: "Kiểm tra lại",
      variant: "primary",
    });

    if (!isConfirmed) return;

    setApprovingCode(order.orderCode);
    const res = await approveOrderPaymentAction(order.orderCode);
    setApprovingCode(null);

    if (!res.success) {
      showToast(res.message || "Xác nhận thanh toán thất bại.", "error");
      return;
    }

    showToast(`Đã duyệt thanh toán đơn #${order.orderCode}!`, "success");
    await loadOrders();
  };

  // 4. Xóa đơn hàng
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
            Đơn hàng & Trạng thái
          </h1>
          <p className="text-xs text-[#78716c]">
            Quản lý yêu cầu mua template, đối soát VietQR, liên hệ Zalo và bàn giao link thành phẩm
          </p>
        </div>
      </div>

      {/* 2. Thanh tìm kiếm & Tabs lọc trạng thái */}
      <div className="bg-white dark:bg-[#181216] p-4 rounded-3xl border border-[#f3dcdb] dark:border-[#2a1d25] shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative w-full md:max-w-md">
            <Search className="w-3.5 h-3.5 text-[#9a8c90] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo mã đơn, tên khách hoặc số điện thoại..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-full bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
            />
          </div>

          <span className="text-xs text-[#78716c] whitespace-nowrap self-end md:self-center">
            Hiển thị: <strong className="text-[#1c1917] dark:text-white">{filteredOrders.length}</strong> / {orders.length} đơn
          </span>
        </div>

        {/* Lọc theo Tab */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 border-t border-[#f3dcdb]/60 dark:border-[#2a1d25]">
          {(
            [
              { label: "Tất cả", value: "ALL" },
              { label: "Mới yêu cầu", value: "NEW_REQUEST" },
              { label: "Đã liên hệ", value: "CONTACTED" },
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
                    ? "bg-primary text-white font-bold"
                    : "bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2a1d25] text-[#78716c] hover:text-[#1c1917] dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Bảng / Danh sách đơn hàng */}
      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#f3dcdb] dark:border-[#2a1d25] pb-4">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-primary" />
            <span>Danh sách yêu cầu đặt hàng</span>
          </h2>
          <span className="text-xs text-[#78716c]">Đồng bộ thời gian thực từ MySQL</span>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-2 text-[#78716c]">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span className="text-xs">Đang đồng bộ dữ liệu đơn hàng...</span>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#78716c]">
            Không tìm thấy đơn hàng nào phù hợp với bộ lọc.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const statusCfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.NEW_REQUEST;
              const isApproving = approvingCode === order.orderCode;

              return (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2a1d25] flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {/* Dropdown cập nhật nhanh trạng thái */}
                      <select
                        value={order.status}
                        onChange={(e) => handleQuickStatusChange(order.id, e.target.value)}
                        className={`px-3 py-1 rounded-full font-bold text-[10px] border focus:outline-none cursor-pointer ${statusCfg.className}`}
                      >
                        <option value="NEW_REQUEST">1. Mới yêu cầu</option>
                        <option value="CONTACTED">2. Đã liên hệ Zalo</option>
                        <option value="IN_PROGRESS">3. Đang thiết lập (Setup)</option>
                        <option value="COMPLETED">4. Đã hoàn thành</option>
                        <option value="CANCELLED">Đã hủy</option>
                      </select>

                      <span className="font-mono font-bold text-primary">#{order.orderCode}</span>
                      <span className="font-bold text-sm text-[#1c1917] dark:text-white">
                        {order.customerName}
                      </span>
                      <span className="text-[#78716c]">
                        ({new Date(order.createdAt).toLocaleDateString("vi-VN")})
                      </span>
                    </div>

                    <p className="text-[#78716c]">
                      Mẫu sản phẩm:{" "}
                      <strong className="text-[#1c1917] dark:text-white">
                        {order.asset?.title || "Template tùy chỉnh"}
                      </strong>{" "}
                      — <span className="font-bold text-primary">{Math.round(Number(order.totalAmount || 0)).toLocaleString("vi-VN")}đ</span>
                    </p>

                    {/* Ghi chú của khách */}
                    {order.customerNote && (
                      <p className="text-[#78716c] italic bg-white dark:bg-[#181216] p-2.5 rounded-xl border border-[#f3dcdb] dark:border-[#2a1d25]">
                        💬 Yêu cầu khách: &quot;{order.customerNote}&quot;
                      </p>
                    )}

                    {/* Ghi chú nội bộ của Admin */}
                    {order.adminNote && (
                      <p className="text-amber-800 dark:text-amber-300 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20">
                        📌 Ghi chú Admin: {order.adminNote}
                      </p>
                    )}

                    {/* Link bàn giao sản phẩm */}
                    {order.resultUrl && (
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <span className="text-emerald-600 font-semibold">🌐 Link bàn giao:</span>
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

                  {/* Cụm nút thao tác */}
                  <div className="flex items-center gap-2 flex-wrap shrink-0">
                    {/* Nút phê duyệt nhanh nhận tiền nếu khách vừa chuyển khoản */}
                    {order.status === "NEW_REQUEST" && (
                      <button
                        type="button"
                        disabled={isApproving}
                        onClick={() => handleApprovePayment(order)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                        title="Bấm để xác nhận tiền đã vào tài khoản"
                      >
                        {isApproving ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCheck className="w-3.5 h-3.5" />
                        )}
                        <span>Xác nhận nhận tiền</span>
                      </button>
                    )}

                    {/* Nút mở Zalo */}
                    <a
                      href={`https://zalo.me/${order.customerPhone}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:opacity-95 flex items-center gap-1.5 shadow-xs"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Zalo ({order.customerPhone})</span>
                    </a>

                    {/* Nút gửi email */}
                    <a
                      href={`mailto:${order.customerEmail}`}
                      className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#2a1d25] hover:bg-[#fff5f5] text-[#575053] dark:text-neutral-300"
                      title="Gửi Email"
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </a>

                    {/* Nút Sửa */}
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(order)}
                      className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#2a1d25] hover:bg-[#fff5f5] text-[#575053] dark:text-neutral-300 cursor-pointer inline-flex items-center gap-1"
                      title="Chỉnh sửa đơn hàng"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Sửa</span>
                    </button>

                    {/* Nút Xóa */}
                    <button
                      type="button"
                      onClick={() => handleDelete(order)}
                      className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#2a1d25] hover:bg-red-50 text-red-500 cursor-pointer inline-flex items-center gap-1"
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

      {/* 4. Modal chỉnh sửa chi tiết đơn hàng */}
      {isEditModalOpen && editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="fixed inset-0" onClick={() => setIsEditModalOpen(false)} />

          <div className="relative w-full max-w-lg bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-6 shadow-2xl z-10 space-y-4 text-xs text-[#1c1917] dark:text-white animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#f3dcdb] dark:border-[#2a1d25] pb-3">
              <div>
                <h3 className="font-bold text-sm">
                  Chỉnh sửa đơn hàng: <span className="font-mono text-primary">#{editingOrder.orderCode}</span>
                </h3>
                <p className="text-[11px] text-[#78716c]">Khách hàng: {editingOrder.customerName}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Trạng thái xử lý</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as OrderItem["status"])}
                    className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary font-bold text-primary"
                  >
                    <option value="NEW_REQUEST">1. Mới yêu cầu</option>
                    <option value="CONTACTED">2. Đã liên hệ Zalo</option>
                    <option value="IN_PROGRESS">3. Đang thiết lập (Setup)</option>
                    <option value="COMPLETED">4. Đã hoàn thành</option>
                    <option value="CANCELLED">Đã hủy</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Tổng tiền thanh toán (VNĐ)</label>
                  <input
                    type="number"
                    step="1000"
                    min="0"
                    required
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary font-bold text-primary"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">Link bàn giao sản phẩm hoàn thiện (Result URL)</label>
                <input
                  type="url"
                  value={resultUrl}
                  onChange={(e) => setResultUrl(e.target.value)}
                  placeholder="https://khachhang.giftspace.vn hoặc link Drive bàn giao..."
                  className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Ghi chú quản trị (Admin Note)</label>
                <textarea
                  rows={3}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Ví dụ: Đã cọc 50%, hạn bàn giao thứ 6 tuần này..."
                  className="w-full p-2.5 rounded-xl bg-[#fff9f9] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary resize-none"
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