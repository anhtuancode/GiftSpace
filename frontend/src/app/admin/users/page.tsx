// frontend/src/app/admin/users/page.tsx
"use client";

import { useState, useEffect, FormEvent } from "react";
import { ShieldCheck, UserCheck, Edit3, X, Loader2, Search } from "lucide-react";
import { findAll, update, UserItem, deleteUser } from "@/features/users/actions/user-admin.actions";
import { useToast } from "@/features/common/store/use-toast";
import { useConfirmModal } from "@/features/common/store/use-confirm-modal";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { showToast } = useToast();
  const { confirm } = useConfirmModal();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"ADMIN" | "USER">("USER");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await findAll();
      setUsers(data);
    } catch (error) {
      console.error("Lỗi tải danh sách user:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleOpenEdit = (user: UserItem) => {
    setEditingUser(user);
    setName(user.name || "");
    setPhone(user.phone || "");
    setRole(user.role);
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setSubmitting(true);
    setErrorMsg(null);

    const res = await update(editingUser.id, {
      name,
      phone,
      role,
    });

    setSubmitting(false);

    if (!res.success) {
      setErrorMsg(res.message || "Cập nhật thất bại.");
      return;
    }

    setIsModalOpen(false);
    await loadUsers();
  };

  const handleDelete = async (u: UserItem) => {
    // Gọi hộp thoại xác nhận chuyên nghiệp:
    const isConfirmed = await confirm({
      title: "Xóa tài khoản thành viên",
      message: `Bạn có chắc chắn muốn xóa "${u.name || u.email}"? Thao tác này sẽ xóa vĩnh viễn tài khoản khỏi hệ thống.`,
      confirmText: "Xóa vĩnh viễn",
      cancelText: "Hủy bỏ",
      variant: "danger",
    });

    if (!isConfirmed) return; // Nếu bấm Hủy bỏ thì dừng lại

    // Nếu bấm Xác nhận -> Gọi Server Action xóa thật trong DB
    const res = await deleteUser(u.id);
    if (!res.success) {
      showToast(res.message || "Xóa thất bại.", "error");
      return;
    }

    showToast("Đã xóa người dùng thành công!", "success");
    await loadUsers(); // Cập nhật lại danh sách
  }

  // Lọc tìm kiếm theo tên hoặc email
  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-primary">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>QUẢN TRỊ THÀNH VIÊN</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1c1917] dark:text-white tracking-tight">
            Khách hàng
          </h1>
          <p className="text-xs text-[#78716c] dark:text-[#a89fa5]">
            Quản lý tài khoản thành viên đăng ký trên hệ thống và phân quyền quản trị (Admin / User)
          </p>
        </div>
      </div>

      {/* Thanh tìm kiếm */}
      <div className="bg-white dark:bg-[#181216] p-3 rounded-3xl border border-[#f3dcdb] dark:border-[#2a1d24] shadow-2xs flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="w-3.5 h-3.5 text-[#9a8c90] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc email thành viên..."
            className="w-full pl-9 pr-4 py-1.5 text-xs rounded-full bg-[#fffafa] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] text-[#1c1917] dark:text-white placeholder:text-[#9a8c90] focus:outline-none focus:border-primary"
          />
        </div>
        <span className="text-xs text-[#78716c] dark:text-[#a89fa5] px-3">
          Tổng số: <strong className="text-[#1c1917] dark:text-white">{filteredUsers.length}</strong> tài khoản
        </span>
      </div>

      {/* Bảng danh sách */}
      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl overflow-hidden shadow-2xs">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-2 text-[#78716c] dark:text-[#a89fa5]">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span className="text-xs">Đang đồng bộ dữ liệu người dùng từ MySQL...</span>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#78716c] dark:text-[#a89fa5]">
            Không tìm thấy tài khoản nào phù hợp.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#f3dcdb] dark:border-[#2a1d24] bg-[#fffafa] dark:bg-[#140e12] text-[#78716c] dark:text-[#a89fa5] font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-4 px-6">Họ và tên</th>
                  <th className="py-4 px-4">Email</th>
                  <th className="py-4 px-4">Số điện thoại</th>
                  <th className="py-4 px-4">Vai trò (Role)</th>
                  <th className="py-4 px-6 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f7e6e8] dark:divide-[#2a1d25]">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[#fffafa] dark:hover:bg-[#1f161c] transition-colors">
                    <td className="py-4 px-6 font-bold text-[#1c1917] dark:text-white">
                      {u.name || "Chưa cập nhật tên"}
                    </td>
                    <td className="py-4 px-4 text-[#78716c] dark:text-[#a89fa5]">
                      {u.email}
                    </td>
                    <td className="py-4 px-4 text-[#78716c] dark:text-[#a89fa5]">
                      {u.phone || "Chưa cập nhật"}
                    </td>
                    <td className="py-4 px-4">
                      {u.role === "ADMIN" ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:bg-[#2a1720] dark:text-[#f47296] border border-amber-500/20 dark:border-[#4d2436]">
                          <ShieldCheck className="w-3 h-3" /> ADMIN
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-primary/10 dark:bg-[#221a1f] dark:border dark:border-[#362930] text-primary dark:text-[#e6dce1]">
                          <UserCheck className="w-3 h-3" /> USER
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(u)}
                          className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#2f2229] dark:bg-[#1d151a] hover:bg-[#fff5f5] dark:hover:bg-[#281d23] text-[#575053] dark:text-[#dfd5da] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                          title="Chỉnh sửa thông tin"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Sửa</span>
                        </button>

                        <button
                          onClick={() => handleDelete(u)}
                          className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#3d2430] dark:bg-[#22151c] hover:bg-red-50 dark:hover:bg-[#2e1823] text-red-500 dark:text-[#f47296] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                          title="Xóa tài khoản"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Xóa</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Chỉnh sửa User */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-md bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-6 shadow-2xl space-y-4 text-[#1c1917] dark:text-white">
            <div className="flex items-center justify-between border-b border-[#f3dcdb] dark:border-[#2a1d25] pb-3">
              <h3 className="font-bold text-sm">Chỉnh sửa thông tin thành viên</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-[#241b21] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Email (Không thể đổi)</label>
                <input
                  type="email"
                  disabled
                  value={editingUser?.email || ""}
                  className="w-full px-3 py-2 rounded-xl bg-gray-100 dark:bg-neutral-800 border border-[#f3dcdb] dark:border-[#2a1d25] text-gray-500 dark:text-[#a89fa5] cursor-not-allowed"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Họ và tên</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Số điện thoại (Zalo)</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Vai trò quyền hạn (Role)</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as "ADMIN" | "USER")}
                  className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary font-bold text-primary"
                >
                  <option value="USER" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">
                    USER (Khách hàng)
                  </option>
                  <option value="ADMIN" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">
                    ADMIN (Quản trị viên)
                  </option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#f3dcdb] dark:border-[#2a1d25]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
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