// frontend/src/app/admin/orders/page.tsx
"use client";

import { useState } from "react";
import { ShoppingBag, Phone, Mail, CheckCircle2, Clock, AlertCircle, Edit3, Trash2, Plus, X } from "lucide-react";

interface OrderItem {
  id: string;
  code: string;
  customerName: string;
  phone: string;
  email: string;
  productName: string;
  amount: string;
  status: "PENDING" | "PAID_CONTACTING" | "IN_PROGRESS" | "COMPLETED";
  statusLabel: string;
  note: string;
  createdAt: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderItem[]>([
    {
      id: "1",
      code: "GH-8841",
      customerName: "Vũ Minh Nhật",
      phone: "0789496755",
      email: "minhnhat@example.com",
      productName: "Minimalist Wedding Invite • Monolith",
      amount: "$140.00",
      status: "PAID_CONTACTING",
      statusLabel: "Đã thanh toán - Chờ liên hệ Zalo",
      note: "Muốn đổi tông màu hồng và gắn logo riêng.",
      createdAt: "10 phút trước",
    },
    {
      id: "2",
      code: "GH-8842",
      customerName: "Trần Đức Anh",
      phone: "0912345678",
      email: "ducanh@example.com",
      productName: "Nexus SaaS Dashboard",
      amount: "$59.00",
      status: "PENDING",
      statusLabel: "Chờ thanh toán (Pending)",
      note: "Khách đang quét mã QR VietQR.",
      createdAt: "25 phút trước",
    },
  ]);

  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Đổi trạng thái đơn hàng
  const handleStatusChange = (id: string, newStatus: OrderItem["status"]) => {
    const labels: Record<OrderItem["status"], string> = {
      PENDING: "Chờ thanh toán (Pending)",
      PAID_CONTACTING: "Đã thanh toán - Chờ liên hệ Zalo",
      IN_PROGRESS: "Đang bàn giao setup",
      COMPLETED: "Đã hoàn thành",
    };

    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === id ? { ...ord, status: newStatus, statusLabel: labels[newStatus] } : ord
      )
    );
  };

  const handleDelete = (id: string) => {
    if (!confirm("Bạn có chắc muốn xóa đơn hàng này?")) return;
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-primary">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>QUẢN LÝ GIAO DỊCH & ĐƠN HÀNG</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1c1917] dark:text-white tracking-tight">
            Đơn hàng & Trạng thái
          </h1>
          <p className="text-xs text-[#78716c]">
            Theo dõi đơn hàng đã thanh toán, đơn đang pending và tiến độ bàn giao cho khách
          </p>
        </div>
      </div>

      {/* Danh sách đơn hàng */}
      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#f3dcdb] dark:border-[#2a1d25] pb-4">
          <h2 className="text-sm font-bold">Tổng số đơn hàng ({orders.length})</h2>
          <span className="text-xs text-[#78716c]">Cập nhật thời gian thực</span>
        </div>

        <div className="space-y-4">
          {orders.map((order) => {
            const isPending = order.status === "PENDING";
            const isCompleted = order.status === "COMPLETED";

            return (
              <div
                key={order.id}
                className="p-4 rounded-2xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2a1d25] flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    {/* Badge trạng thái thay đổi màu động */}
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as OrderItem["status"])}
                      className={`px-3 py-1 rounded-full font-bold text-[10px] focus:outline-none cursor-pointer ${
                        isPending
                          ? "bg-amber-500/10 text-amber-600 border border-amber-500/30"
                          : isCompleted
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/30"
                          : "bg-primary/10 text-primary border border-primary/30"
                      }`}
                    >
                      <option value="PENDING">Chờ thanh toán (Pending)</option>
                      <option value="PAID_CONTACTING">Đã thanh toán - Chờ liên hệ</option>
                      <option value="IN_PROGRESS">Đang tiến hành setup</option>
                      <option value="COMPLETED">Đã hoàn thành</option>
                    </select>

                    <span className="font-mono font-bold text-primary">{order.code}</span>
                    <span className="font-bold text-sm text-[#1c1917] dark:text-white">{order.customerName}</span>
                    <span className="text-[#78716c]">({order.createdAt})</span>
                  </div>

                  <p className="text-[#78716c]">
                    Mẫu đặt: <strong className="text-[#1c1917] dark:text-white">{order.productName}</strong> — <span className="font-bold text-primary">{order.amount}</span>
                  </p>

                  {order.note && (
                    <p className="text-[#78716c] italic bg-white dark:bg-[#181216] p-2.5 rounded-xl border border-[#f3dcdb] dark:border-[#2a1d25]">
                      💬 Yêu cầu: &quot;{order.note}&quot;
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <a
                    href={`https://zalo.me/${order.phone}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:opacity-95 flex items-center gap-1.5 shadow-sm"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Zalo ({order.phone})</span>
                  </a>
                  <button
                    onClick={() => handleDelete(order.id)}
                    className="p-2.5 rounded-xl border border-[#f3dcdb] hover:bg-red-50 text-red-500 transition-colors"
                    title="Xóa đơn"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}