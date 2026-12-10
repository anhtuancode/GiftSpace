// frontend/src/features/assets/components/asset-form-modal.tsx
"use client";

import { useState, useEffect, FormEvent } from "react";
import { X, Loader2, Sparkles } from "lucide-react";
import { AssetItem } from "../api/get-assets";
import { createAssetAction, updateAssetAction } from "../actions/asset-admin.actions";
import { useToast } from "@/features/common/store/use-toast";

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
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("WEB_DESIGN");
  const [originalPrice, setOriginalPrice] = useState("990000");
  const [price, setPrice] = useState("590000");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [webDemoUrl, setWebDemoUrl] = useState("");
  const [mobileDemoUrl, setMobileDemoUrl] = useState("");
  const [mobilePerfScore, setMobilePerfScore] = useState("99");
  const [interactiveSpeed, setInteractiveSpeed] = useState("< 0.6s");
  const [techStackInput, setTechStackInput] = useState("Next.js, Tailwind, TypeScript");
  const [description, setDescription] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  useEffect(() => {
    if (editingAsset) {
      setTitle(editingAsset.title);
      setSlug(editingAsset.slug || "");
      setCategory(editingAsset.category);
      setOriginalPrice(String(editingAsset.originalPrice));
      setPrice(String(editingAsset.price));
      setThumbnailUrl(editingAsset.thumbnailUrl);
      setWebDemoUrl(editingAsset.webDemoUrl || "");
      setMobileDemoUrl(editingAsset.mobileDemoUrl || "");
      setMobilePerfScore(String(editingAsset.mobilePerfScore ?? 99));
      setInteractiveSpeed(editingAsset.interactiveSpeed || "< 0.6s");
      setTechStackInput(
        Array.isArray(editingAsset.techStack)
          ? editingAsset.techStack.join(", ")
          : "Next.js, Tailwind"
      );
      setDescription(editingAsset.description || "");
      setIsPublished(editingAsset.isPublished);
    } else {
      setTitle("");
      setSlug("");
      setCategory("WEB_DESIGN");
      setOriginalPrice("990000");
      setPrice("590000");
      setThumbnailUrl("https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&auto=format&fit=crop&q=80");
      setWebDemoUrl("https://nextjs.org");
      setMobileDemoUrl("https://nextjs.org");
      setMobilePerfScore("99");
      setInteractiveSpeed("< 0.6s");
      setTechStackInput("Next.js, Tailwind, TypeScript");
      setDescription("");
      setIsPublished(true);
    }
  }, [editingAsset, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const generatedSlug =
      slug.trim() ||
      title
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

    const payload = {
      title: title.trim(),
      slug: generatedSlug,
      category,
      originalPrice: Number(originalPrice),
      price: Number(price),
      thumbnailUrl: thumbnailUrl.trim(),
      webDemoUrl: webDemoUrl.trim() || undefined,
      mobileDemoUrl: mobileDemoUrl.trim() || undefined,
      mobilePerfScore: Number(mobilePerfScore),
      interactiveSpeed: interactiveSpeed.trim(),
      techStack: techStackInput.split(",").map((s) => s.trim()).filter(Boolean),
      description: description.trim() || undefined,
      isPublished,
    };

    const res = editingAsset
      ? await updateAssetAction(editingAsset.id, payload)
      : await createAssetAction(payload);

    setSubmitting(false);

    if (!res.success) {
      showToast(res.message || "Thao tác không thành công.", "error");
      return;
    }

    showToast(
      editingAsset ? "Đã cập nhật sản phẩm thành công!" : "Đã tạo sản phẩm mới thành công!",
      "success"
    );
    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-white dark:bg-[#181216] border border-[#f3dcdb] dark:border-[#2a1d25] rounded-3xl p-6 sm:p-7 shadow-2xl z-10 space-y-4 max-h-[90vh] overflow-y-auto text-xs text-[#1c1917] dark:text-white">
        <div className="flex items-center justify-between border-b border-[#f3dcdb] dark:border-[#2a1d25] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-sm">
              {editingAsset ? "Chỉnh sửa sản phẩm mẫu" : "Thêm sản phẩm mẫu mới"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#241b21] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Tên sản phẩm *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Lumina Portfolio Template"
                className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Đường dẫn tĩnh (Slug)</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="vd: lumina-portfolio"
                className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary font-mono text-[11px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-semibold block mb-1">Danh mục</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary font-bold"
              >
                <option value="WEB_DESIGN" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">WEB_DESIGN</option>
                <option value="MOBILE_APPS" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">MOBILE_APPS</option>
                <option value="SAAS" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">SAAS</option>
                <option value="E_COMMERCE" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">E_COMMERCE</option>
                <option value="PORTFOLIO" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">PORTFOLIO</option>
                <option value="BRANDING" className="bg-white dark:bg-[#181216] text-[#1c1917] dark:text-white">BRANDING</option>
              </select>
            </div>
            <div>
              <label className="font-semibold block mb-1">Giá gốc niêm yết (VNĐ)</label>
              <input
                type="number"
                step="1000"
                min="0"
                required
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Giá bán thực tế (VNĐ) *</label>
              <input
                type="number"
                step="1000"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary font-bold text-primary"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1">Đường dẫn ảnh Thumbnail (URL) *</label>
            <input
              type="url"
              required
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Link Web Demo</label>
              <input
                type="url"
                value={webDemoUrl}
                onChange={(e) => setWebDemoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">
                Link Mobile Live Demo{" "}
                <span className="font-normal text-[11px] text-[#78716c] dark:text-[#a89fa5]">
                  (Tùy chọn — dùng Link Web nếu bỏ trống)
                </span>
              </label>
              <input
                type="url"
                value={mobileDemoUrl}
                onChange={(e) => setMobileDemoUrl(e.target.value)}
                placeholder="https://... (để trống sẽ tự fallback sang Web Demo)"
                className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Điểm hiệu năng Mobile (mobilePerfScore)</label>
              <input
                type="number"
                min="1"
                max="100"
                value={mobilePerfScore}
                onChange={(e) => setMobilePerfScore(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Tốc độ tương tác (interactiveSpeed)</label>
              <input
                type="text"
                value={interactiveSpeed}
                onChange={(e) => setInteractiveSpeed(e.target.value)}
                placeholder="VD: < 0.6s"
                className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1">Công nghệ (Tech Stack - phân tách bằng dấu phẩy)</label>
            <input
              type="text"
              value={techStackInput}
              onChange={(e) => setTechStackInput(e.target.value)}
              placeholder="Next.js 15, Tailwind, TypeScript"
              className="w-full px-3 py-2 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Mô tả sản phẩm</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Giới thiệu tính năng nổi bật..."
              className="w-full p-2.5 rounded-xl bg-[#fff9f9] dark:bg-[#120d10] border border-[#f3dcdb] dark:border-[#2b1e25] focus:outline-none focus:border-primary resize-none"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer pt-1 select-none">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="w-4 h-4 rounded accent-primary"
            />
            <span className="font-semibold">Hiển thị công khai trên trang chủ</span>
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#f3dcdb] dark:border-[#2a1d25]">
            <button
              type="button"
              onClick={onClose}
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
              <span>{editingAsset ? "Lưu thay đổi" : "Tạo sản phẩm"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}