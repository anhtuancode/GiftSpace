// frontend/src/app/admin/users/page.tsx
"use client";

import { useState, FormEvent } from "react";
import { Users, ShieldCheck, UserCheck, Plus, Edit3, Trash2, X, Mail, Phone, Calendar } from "lucide-react";

interface UserItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "ADMIN" | "USER";
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([
    {
      id: "1",
      name: "Studio Aurora (Admin)",
      email: "lead1122@giftspace.vn",
      phone: "0789496755",
      role: "ADMIN",
      createdAt: "15/10/2026",
    },
    {
      id: "2",
      name: "Nguyễn Văn A",
      email: "nguyenvana@example.com",
      phone: "0912345678",
      role: "USER",
      createdAt: "16/10/2026",
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"ADMIN" | "USER">("USER");

  const handleOpenCreate = () => {
    setEditingUser(null);
    setName("");
    setEmail("");
    setPhone("");
    setRole("USER");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: UserItem) => {
    setEditingUser(user);
    setName(user.name);
    setEmail(user.email);
    setPhone(user.phone);
    setRole(user.role);
    setIsModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      setUsers((prev) =>
        prev.map((u) => (u.id === editingUser.id ? { ...u, name, email, phone, role } : u))
      );
    } else {
      const newUser: UserItem = {
        id: Date.now().toString(),
        name,
        email,
        phone,
        role,
        createdAt: "Hôm nay",
      };
      setUsers((prev) => [newUser, ...prev]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa tài khoản này?")) return;
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-primary">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>QUẢN TRỊ THÀNH VIÊN</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1c1917] dark:text-white tracking-tight">
            Khách hàng
          </h1>
          <p className="text-xs text-[#78716c]">
            Thêm sửa xóa tài khoản người dùng, xem thông tin liên hệ và phân quyền quản trị hệ thống
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 rounded-full bg-primary text-white text-xs font-bold hover:opacity-95 flex items-center gap-2 shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm người dùng mới</span>
        </button>
      </div>

      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#f3dcdb] dark:border-[#2a1d25] bg-[#fffafa] dark:bg-[#1f161c] text-[#78716c] font-bold uppercase text-[10px] tracking-wider">
                <th className="py-4 px-6">Họ và tên</th>
                <th className="py-4 px-4">Email</th>
                <th className="py-4 px-4">Số điện thoại</th>
                <th className="py-4 px-4">Vai trò</th>
                <th className="py-4 px-6 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f7e6e8] dark:divide-[#2a1d25]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#fffafa] dark:hover:bg-[#1f161c] transition-colors">
                  <td className="py-4 px-6 font-bold text-[#1c1917] dark:text-white">
                    {u.name}
                  </td>
                  <td className="py-4 px-4 text-[#78716c]">
                    {u.email}
                  </td>
                  <td className="py-4 px-4 text-[#78716c]">
                    {u.phone || "Chưa cập nhật"}
                  </td>
                  <td className="py-4 px-4">
                    {u.role === "ADMIN" ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20">
                        <ShieldCheck className="w-3 h-3" /> ADMIN
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                        <UserCheck className="w-3 h-3" /> USER
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenEdit(u)}
                        className="p-2 rounded-xl border border-[#f3dcdb] hover:bg-[#fff5f5] text-[#575053] cursor-pointer"
                        title="Sửa"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(u.id)}
                        className="p-2 rounded-xl border border-[#f3dcdb] hover:bg-red-50 text-red-500 cursor-pointer"
                        title="Xóa"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Thêm/Sửa User */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-md bg-white border border-[#f3dcdb] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#f3dcdb] pb-3">
              <h3 className="font-bold text-sm">
                {editingUser ? "Chỉnh sửa thông tin người dùng" : "Thêm người dùng mới"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-full hover:bg-gray-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Họ và tên</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] border border-[#f3dcdb] focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] border border-[#f3dcdb] focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Số điện thoại (Zalo)</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] border border-[#f3dcdb] focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Vai trò quyền hạn</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as "ADMIN" | "USER")}
                  className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] border border-[#f3dcdb] focus:outline-none focus:border-primary font-bold text-primary"
                >
                  <option value="USER">USER (Khách hàng)</option>
                  <option value="ADMIN">ADMIN (Quản trị)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#f3dcdb]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#f3dcdb] font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary text-white font-bold"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}