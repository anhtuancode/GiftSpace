// frontend/src/app/admin/assets/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Edit3, Trash2, Loader2, ExternalLink } from "lucide-react";
import { fetchAssets, AssetItem } from "@/features/assets/api/get-assets";
import { deleteAssetAction, updateAssetAction } from "@/features/assets/actions/asset-admin.actions";
import { AssetFormModal } from "@/features/assets/components/asset-form-modal";

const CATEGORIES = [
  { label: "Tất cả", value: "ALL" },
  { label: "Web Design", value: "WEB_DESIGN" },
  { label: "Mobile Apps", value: "MOBILE_APPS" },
  { label: "E-commerce", value: "E_COMMERCE" },
  { label: "SaaS", value: "SAAS" },
  { label: "Portfolio", value: "PORTFOLIO" },
];

export default function AdminAssetsPage() {
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("ALL");
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<AssetItem | null>(null);

  const loadAssets = async () => {
    setLoading(true);
    try {
      const data = await fetchAssets({
        category,
        search,
        includeHidden: true,
        limit: 50,
      });
      setAssets(data.items);
    } catch (error) {
      console.error("Lỗi tải danh sách sản phẩm:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
  }, [category, search]);

  const handleOpenCreate = () => {
    setEditingAsset(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: AssetItem) => {
    setEditingAsset(item);
    setIsModalOpen(true);
  };

  const handleTogglePublish = async (item: AssetItem) => {
    await updateAssetAction(item.id, { isPublished: !item.isPublished });
    await loadAssets();
  };

  const handleDelete = async (item: AssetItem) => {
    if (!confirm(`Bạn có chắc muốn xóa sản phẩm "${item.title}"?`)) return;
    const res = await deleteAssetAction(item.id);
    if (!res.success) {
      alert(res.message);
      return;
    }
    await loadAssets();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-primary">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>QUẢN LÝ KHO TÀI NGUYÊN</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1c1917] dark:text-white tracking-tight">
            Sản phẩm
          </h1>
          <p className="text-xs text-[#78716c]">
            Thêm mới, chỉnh sửa giá bán, đường dẫn Live Demo và ẩn/hiện template
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 rounded-full bg-primary text-white text-xs font-bold hover:opacity-90 transition-opacity inline-flex items-center gap-2 shadow-sm shadow-primary/20 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo sản phẩm mới</span>
        </button>
      </div>

      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white dark:bg-[#181216] p-3 rounded-3xl border border-[#f3dcdb] dark:border-[#2a1d25] shadow-2xs">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => {
            const active = category === cat.value;
            return (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`px-4 py-1.5 rounded-full text-xs whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? "bg-primary text-white shadow-2xs font-bold"
                    : "text-[#78716c] font-medium hover:bg-[#fdf2f4] hover:text-[#1c1917]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-[#9a8c90] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên template..."
            className="w-full pl-9 pr-4 py-1.5 text-xs rounded-full bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl overflow-hidden shadow-2xs">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-2 text-[#78716c]">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span className="text-xs">Đang tải danh sách sản phẩm...</span>
          </div>
        ) : assets.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <p className="text-sm font-bold">Chưa có sản phẩm nào</p>
            <button
              onClick={handleOpenCreate}
              className="px-4 py-2 rounded-full bg-primary text-white text-xs font-bold cursor-pointer"
            >
              + Thêm sản phẩm đầu tiên
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#f3dcdb] dark:border-[#2a1d25] bg-[#fffafa] dark:bg-[#1f161c] text-[#78716c] font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-4 px-6">Template</th>
                  <th className="py-4 px-4">Danh mục</th>
                  <th className="py-4 px-4">Giá bán</th>
                  <th className="py-4 px-4">Thống kê</th>
                  <th className="py-4 px-4">Trạng thái</th>
                  <th className="py-4 px-6 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f7e6e8] dark:divide-[#2a1d25]">
                {assets.map((item) => (
                  <tr key={item.id} className="hover:bg-[#fffafa] dark:hover:bg-[#1f161c] transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          className="w-14 h-10 rounded-xl object-cover border border-[#f3dcdb] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-[#1c1917] dark:text-white truncate max-w-xs">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#9a8c90] font-mono truncate max-w-xs">
                            /{item.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-[#fdf2f4] dark:bg-primary/15 text-primary font-bold text-[10px]">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-bold text-primary text-sm">${Number(item.price).toFixed(2)}</span>
                    </td>
                    <td className="py-4 px-4 text-[#78716c]">
                      <span>{item.viewsCount} xem</span> • <strong className="text-[#1c1917] dark:text-white">{item.ordersCount} đơn</strong>
                    </td>
                    <td className="py-4 px-4">
                      <button
                        onClick={() => handleTogglePublish(item)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer hover:opacity-80 ${
                          item.isPublished ? "bg-[#fce4e8] text-primary" : "bg-[#f3e5e8] text-[#78716c]"
                        }`}
                      >
                        {item.isPublished ? "Đang bán" : "Đang ẩn"}
                      </button>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {item.webDemoUrl && (
                          <a
                            href={item.webDemoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-xl border border-[#f3dcdb] hover:bg-[#fdf2f4] text-[#78716c]"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-2 rounded-xl border border-[#f3dcdb] hover:bg-[#fdf2f4] text-[#575053] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          className="p-2 rounded-xl border border-[#f3dcdb] hover:bg-red-50 text-red-500 cursor-pointer"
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
        )}
      </div>

      <AssetFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadAssets}
        editingAsset={editingAsset}
      />
    </div>
  );
}