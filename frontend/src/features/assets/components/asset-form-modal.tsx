// frontend/src/features/assets/components/asset-form-modal.tsx
"use client";

import { useState, useEffect, FormEvent } from "react";
import { X, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { AssetItem } from "../api/get-assets";
import {
  createAssetAction,
  updateAssetAction,
} from "../actions/asset-admin.actions";

interface AssetFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editingAsset: AssetItem | null;
}

export function AssetFormModal({
  isOpen,
  onClose,
  onSuccess,
  editingAsset,
}: AssetFormModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("PORTFOLIO");
  const [originalPrice, setOriginalPrice] = useState("79");
  const [price, setPrice] = useState("49");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [webDemoUrl, setWebDemoUrl] = useState("https://nextjs.org");
  const [mobileDemoUrl, setMobileDemoUrl] = useState("https://nextjs.org");
  const [techStackInput, setTechStackInput] = useState("Figma, Next.js 15, Tailwind");
  const [description, setDescription] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  // Tự động đổ dữ liệu vào form khi bấm nút Chỉnh sửa hoặc làm mới khi bấm Tạo mới
  useEffect(() => {
    setErrorMsg(null);
    if (editingAsset) {
      setTitle(editingAsset.title);
      setCategory(editingAsset.category);
      setOriginalPrice(String(editingAsset.originalPrice));
      setPrice(String(editingAsset.price));
      setThumbnailUrl(editingAsset.thumbnailUrl);
      setWebDemoUrl(editingAsset.webDemoUrl || "");
      setMobileDemoUrl(editingAsset.mobileDemoUrl || "");
      setTechStackInput(
        Array.isArray(editingAsset.techStack)
          ? editingAsset.techStack.join(", ")
          : "Figma, Next.js 15, Tailwind"
      );
      setDescription(editingAsset.description || "");
      setIsPublished(editingAsset.isPublished ?? true);
    } else {
      setTitle("");
      setCategory("PORTFOLIO");
      setOriginalPrice("79");
      setPrice("49");
      setThumbnailUrl(
        "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&auto=format&fit=crop&q=80"
      );
      setWebDemoUrl("https://nextjs.org");
      setMobileDemoUrl("https://nextjs.org");
      setTechStackInput("Figma, Next.js 15, Tailwind");
      setDescription("");
      setIsPublished(true);
    }
  }, [editingAsset, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    const payload = {
      title: title.trim(),
      category,
      originalPrice: Number(originalPrice),
      price: Number(price),
      thumbnailUrl: thumbnailUrl.trim(),
      webDemoUrl: webDemoUrl.trim() || undefined,
      mobileDemoUrl: mobileDemoUrl.trim() || undefined,
      techStack: techStackInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      description: description.trim() || undefined,
      isPublished,
    };

    const res = editingAsset
      ? await updateAssetAction(editingAsset.id, payload)
      : await createAssetAction(payload);

    setSubmitting(false);

    if (!res.success) {
      setErrorMsg(res.message || "Có lỗi xảy ra khi lưu sản phẩm.");
      return;
    }

    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      {/* Click nền ngoài để đóng */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Nội dung Modal */}
      <div className="relative w-full max-w-xl bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-6 sm:p-7 shadow-2xl z-10 space-y-5 max-h-[92vh] overflow-y-auto text-[#1c1917] dark:text-white">
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-[#f3dcdb] dark:border-[#2a1d25] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#fdf2f4] dark:bg-primary/20 text-primary flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold">
                {editingAsset ? "Chỉnh sửa sản phẩm" : "Tạo sản phẩm mẫu mới"}
              </h3>
              <p className="text-[11px] text-[#78716c]">
                Cập nhật thông tin hiển thị và đường dẫn Live Demo trên GiftSpace
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#fdf2f4] dark:hover:bg-[#241920] text-[#78716c] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Thông báo lỗi nếu có */}
        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form nhập liệu */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Tên sản phẩm */}
          <div className="space-y-1.5">
            <label className="font-semibold block">Tên sản phẩm mẫu *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Lumina — Agency Portfolio Template"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
            />
          </div>

          {/* Danh mục, Giá gốc, Giá bán */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="font-semibold block">Danh mục *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
              >
                <option value="WEB_DESIGN">Web Design</option>
                <option value="MOBILE_APPS">Mobile Apps</option>
                <option value="E_COMMERCE">E-commerce</option>
                <option value="SAAS">SaaS</option>
                <option value="PORTFOLIO">Portfolio</option>
                <option value="BRANDING">Branding</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold block">Giá gốc niêm yết ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold block">Giá bán thực tế ($) *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary font-bold text-primary"
              />
            </div>
          </div>

          {/* Ảnh Thumbnail */}
          <div className="space-y-1.5">
            <label className="font-semibold block">Đường dẫn ảnh Thumbnail (URL) *</label>
            <input
              type="url"
              required
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
            />
          </div>

          {/* Link Web Demo & Mobile Demo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="font-semibold block">Link Web Demo</label>
              <input
                type="url"
                value={webDemoUrl}
                onChange={(e) => setWebDemoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold block">Link Mobile Live Demo (Iframe)</label>
              <input
                type="url"
                value={mobileDemoUrl}
                onChange={(e) => setMobileDemoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Công nghệ */}
          <div className="space-y-1.5">
            <label className="font-semibold block">
              Công nghệ sử dụng (Ngăn cách bằng dấu phẩy)
            </label>
            <input
              type="text"
              value={techStackInput}
              onChange={(e) => setTechStackInput(e.target.value)}
              placeholder="Figma, Next.js 15, Tailwind"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary"
            />
          </div>

          {/* Mô tả */}
          <div className="space-y-1.5">
            <label className="font-semibold block">Mô tả chi tiết sản phẩm</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Giới thiệu các tính năng nổi bật của mẫu sản phẩm..."
              className="w-full p-3.5 rounded-xl bg-[#fffafa] dark:bg-[#1f161c] border border-[#f3dcdb] dark:border-[#2d1e27] focus:outline-none focus:border-primary resize-none"
            />
          </div>

          {/* Trạng thái hiển thị */}
          <label className="flex items-center gap-2.5 cursor-pointer pt-1 select-none">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="w-4 h-4 rounded accent-primary"
            />
            <span className="font-semibold">
              Hiển thị công khai trên Trang Chủ ngay sau khi lưu
            </span>
          </label>

          {/* Nút Hủy & Lưu */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#f3dcdb] dark:border-[#2a1d25]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-[#f3dcdb] dark:border-[#2d1e27] font-semibold hover:bg-[#fdf2f4] dark:hover:bg-[#241920] transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-full bg-primary text-white font-bold hover:opacity-90 disabled:opacity-50 flex items-center gap-1.5 shadow-md shadow-primary/25 transition-opacity cursor-pointer"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingAsset ? "Lưu thay đổi" : "Tạo sản phẩm"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}