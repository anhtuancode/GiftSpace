// frontend/src/app/admin/assets/page.tsx
"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Loader2,
  Smartphone,
  Globe,
} from "lucide-react";
import { fetchAssets, AssetItem } from "@/features/assets/api/get-assets";
import {
  deleteAssetAction,
  updateAssetAction,
} from "@/features/assets/actions/asset-admin.actions";
import { AssetFormModal } from "@/features/assets/components/asset-form-modal";
import { MobilePreviewModal } from "@/features/demo/components/mobile-preview-modal";
import { useToast } from "@/features/common/store/use-toast";
import { useConfirmModal } from "@/features/common/store/use-confirm-modal"; 


const CATEGORIES = [
  { label: "Tất cả", value: "ALL" },
  { label: "Web Design", value: "WEB_DESIGN" },
  { label: "Mobile Apps", value: "MOBILE_APPS" },
  { label: "SaaS", value: "SAAS" },
  { label: "E-commerce", value: "E_COMMERCE" },
  { label: "Portfolio", value: "PORTFOLIO" },
];

export default function AdminAssetsPage() {
  const { showToast } = useToast();
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("ALL");
  const [search, setSearch] = useState("");
  const { confirm } = useConfirmModal();

  // State Modal Thêm/Sửa
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<AssetItem | null>(null);

  // State Modal Xem trước Mobile Demo
  const [previewAsset, setPreviewAsset] = useState<AssetItem | null>(null);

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
      console.error("Lỗi tải sản phẩm:", error);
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
    const nextState = !item.isPublished;

    // Nếu đang bán mà muốn ẩn, hiển thị xác nhận dạng warning
    if (item.isPublished) {
      const isConfirmed = await confirm({
        title: "Tạm ẩn sản phẩm",
        message: `Sản phẩm "${item.title}" sẽ không còn hiển thị cho khách hàng trên trang chủ nữa. Bạn có muốn tiếp tục?`,
        confirmText: "Ẩn sản phẩm",
        cancelText: "Hủy",
        variant: "warning",
      });
      if (!isConfirmed) return;
    }

    const res = await updateAssetAction(item.id, { isPublished: nextState });
    if (!res.success) {
      showToast(res.message || "Không thể cập nhật trạng thái hiển thị.", "error");
      return;
    }
    showToast(`Đã ${nextState ? "hiển thị" : "ẩn"} sản phẩm thành công!`, "success");
    await loadAssets();
  };

  const handleDelete = async (item: AssetItem) => {
    const isConfirmed = await confirm({
      title: "Xóa sản phẩm mẫu",
      message: `Bạn có chắc chắn muốn xóa "${item.title}"? Dữ liệu sản phẩm sẽ bị xóa vĩnh viễn khỏi kho tài nguyên.`,
      confirmText: "Xóa vĩnh viễn",
      cancelText: "Giữ lại",
      variant: "danger",
    });

    if (!isConfirmed) return;

    const res = await deleteAssetAction(item.id);
    if (!res.success) {
      showToast(res.message || "Xóa sản phẩm thất bại.", "error");
      return;
    }

    showToast("Đã xóa sản phẩm thành công!", "success");
    await loadAssets();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* 1. Header Trang Quản lý Sản phẩm */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-primary">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>QUẢN LÝ KHO TÀI NGUYÊN</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1c1917] dark:text-white tracking-tight">
            Sản phẩm & Mẫu Demo
          </h1>
          <p className="text-xs text-[#78716c] dark:text-[#a89fa5]">
            Thêm, sửa, xóa template, xem thử trực tiếp trên khung điện thoại di động
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="px-5 py-2.5 rounded-full bg-primary text-white text-xs font-bold hover:opacity-95 transition-opacity inline-flex items-center gap-2 shadow-sm cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo sản phẩm mẫu mới</span>
        </button>
      </div>

      {/* 2. Thanh lọc Danh mục & Ô Tìm kiếm */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white dark:bg-[#181216] p-3 rounded-3xl border border-[#f3dcdb] dark:border-[#2a1d25] shadow-2xs">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => {
            const active = category === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategory(cat.value)}
                className={`px-4 py-1.5 rounded-full text-xs whitespace-nowrap transition-all cursor-pointer ${active
                    ? "bg-primary dark:bg-[#281921] dark:border dark:border-[#452635] text-white shadow-2xs font-bold"
                    : "text-[#78716c] dark:text-[#a89fa5] font-medium hover:bg-[#fdf2f4] dark:hover:bg-[#1f161c] hover:text-[#1c1917] dark:hover:text-white"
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
            className="w-full pl-9 pr-4 py-1.5 text-xs rounded-full bg-[#fffafa] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] text-[#1c1917] dark:text-white placeholder:text-[#9a8c90] focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* 3. Bảng Danh sách Sản phẩm */}
      <div className="bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d24] rounded-3xl overflow-hidden shadow-2xs">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-2 text-[#78716c] dark:text-[#a89fa5]">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span className="text-xs">Đang đồng bộ dữ liệu sản phẩm...</span>
          </div>
        ) : assets.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <p className="text-sm font-bold text-[#1c1917] dark:text-white">
              Chưa có sản phẩm nào phù hợp với bộ lọc
            </p>
            <button
              type="button"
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
                <tr className="border-b border-[#f3dcdb] dark:border-[#2a1d24] bg-[#fffafa] dark:bg-[#140e12] text-[#78716c] dark:text-[#a89fa5] font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-4 px-6">Template</th>
                  <th className="py-4 px-4">Danh mục</th>
                  <th className="py-4 px-4">Giá bán</th>
                  <th className="py-4 px-4">Tốc độ / Hiệu năng</th>
                  <th className="py-4 px-4">Thống kê</th>
                  <th className="py-4 px-4">Trạng thái</th>
                  <th className="py-4 px-6 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f7e6e8] dark:divide-[#2a1d25]">
                {assets.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#fffafa] dark:hover:bg-[#1f161c] transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          className="w-14 h-10 rounded-xl object-cover border border-[#f3dcdb] dark:border-[#2a1d25] shrink-0"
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
                      <span className="px-2.5 py-1 rounded-full bg-primary/10 dark:bg-[#26171f] dark:border dark:border-[#3b222e] text-primary dark:text-[#f47296] font-bold text-[10px]">
                        {item.category}
                      </span>
                    </td>

                    <td className="py-4 px-4 font-bold text-primary">
                      {Math.round(Number(item.price || 0)).toLocaleString("vi-VN")}đ
                      <span className="text-[11px] text-[#9a8c90] line-through ml-1.5 font-normal">
                        {Math.round(Number(item.originalPrice || 0)).toLocaleString("vi-VN")}đ
                      </span>
                    </td>

                    <td className="py-4 px-4 text-[#78716c] dark:text-[#a89fa5]">
                      <span>⚡ {item.interactiveSpeed || "< 0.6s"}</span> •{" "}
                      <span>📱 {item.mobilePerfScore || 99}pt</span>
                    </td>

                    <td className="py-4 px-4 text-[#78716c] dark:text-[#a89fa5]">
                      <span>{item.viewsCount} xem</span> •{" "}
                      <strong className="text-[#1c1917] dark:text-white">
                        {item.ordersCount} đơn
                      </strong>
                    </td>

                    <td className="py-4 px-4">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(item)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer hover:opacity-80 transition-opacity ${item.isPublished
                            ? "bg-emerald-500/10 text-emerald-600 dark:bg-[#221a1f] dark:border dark:border-[#362930] dark:text-[#e6dce1]"
                            : "bg-gray-200 text-gray-600 dark:bg-[#1b1418] dark:border dark:border-[#2b2026] dark:text-[#9c8e95]"
                          }`}
                      >
                        {item.isPublished ? "Đang bán" : "Đang ẩn"}
                      </button>
                    </td>

                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* 1. NÚT DEMO MOBILE (Hình điện thoại) */}
                        <button
                          type="button"
                          onClick={() => setPreviewAsset(item)}
                          disabled={!item.mobileDemoUrl && !item.webDemoUrl}
                          className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#2f2229] dark:bg-[#1d151a] hover:bg-[#fff5f5] dark:hover:bg-[#281d23] text-primary dark:text-[#f47296] transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Demo Mobile (Mô phỏng điện thoại)"
                        >
                          <Smartphone className="w-4 h-4" />
                        </button>

                        {/* 2. NÚT DEMO WEB (Hình website / quả địa cầu) */}
                        {item.webDemoUrl ? (
                          <a
                            href={item.webDemoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#2f2229] dark:bg-[#1d151a] hover:bg-[#fff5f5] dark:hover:bg-[#281d23] text-[#575053] dark:text-[#dfd5da] hover:text-primary transition-colors"
                            title="Demo Website (Mở trang web sang tab mới)"
                          >
                            <Globe className="w-4 h-4" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#2a1d24] text-gray-300 dark:text-[#55474f] cursor-not-allowed"
                            title="Chưa có link Web Demo"
                          >
                            <Globe className="w-4 h-4" />
                          </button>
                        )}

                        {/* 3. NÚT SỬA */}
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#2f2229] dark:bg-[#1d151a] hover:bg-[#fff5f5] dark:hover:bg-[#281d23] text-[#575053] dark:text-[#dfd5da] cursor-pointer inline-flex items-center gap-1 transition-colors"
                          title="Chỉnh sửa thông tin"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span className="text-xs">Sửa</span>
                        </button>

                        {/* 4. NÚT XÓA */}
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="p-2 rounded-xl border border-[#f3dcdb] dark:border-[#3d2430] dark:bg-[#22151c] hover:bg-red-50 dark:hover:bg-[#2e1823] text-red-500 dark:text-[#f47296] cursor-pointer inline-flex items-center gap-1 transition-colors"
                          title="Xóa sản phẩm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="text-xs">Xóa</span>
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

      {/* Modal Thêm / Sửa Sản phẩm */}
      <AssetFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadAssets}
        editingAsset={editingAsset}
      />

      {/* Modal Xem Thử Mobile Demo (iPhone Mockup) */}
      <MobilePreviewModal
        isOpen={Boolean(previewAsset)}
        onClose={() => setPreviewAsset(null)}
        title={previewAsset?.title || ""}
        url={previewAsset?.mobileDemoUrl || previewAsset?.webDemoUrl || null}
        perfScore={previewAsset?.mobilePerfScore}
        interactiveSpeed={previewAsset?.interactiveSpeed}
      />
    </div>
  );
}