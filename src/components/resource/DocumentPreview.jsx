import { useState, useRef } from "react";

const API_BASE = "http://localhost:5000";
const HOVER_DELAY_MS = 300;

const PREVIEWABLE_IMG = ["png", "jpg", "jpeg", "gif", "webp"];
const PREVIEWABLE_PDF = ["pdf"];

function getFileExt(filePath) {
  if (!filePath) return "";
  const parts = filePath.split(".");
  return parts.length > 1 ? parts.pop().toLowerCase() : "";
}

function getPreviewUrl(filePath) {
  if (!filePath) return null;
  const path = filePath.startsWith("/") ? filePath.slice(1) : filePath;
  return `${API_BASE}/${path}`;
}

export default function DocumentPreview({ resource, children }) {
  const [showPreview, setShowPreview] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const timeoutRef = useRef(null);

  const filePath = resource?.file_path;
  const ext = getFileExt(filePath);
  const previewUrl = getPreviewUrl(filePath);

  const canPreviewPdf = PREVIEWABLE_PDF.includes(ext);
  const canPreviewImg = PREVIEWABLE_IMG.includes(ext);
  const canPreview = (canPreviewPdf || canPreviewImg) && previewUrl;

  const handleMouseEnter = (e) => {
    if (!canPreview) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setPosition({ x: rect.right, y: rect.top });
    timeoutRef.current = setTimeout(() => setShowPreview(true), HOVER_DELAY_MS);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
    setShowPreview(false);
  };

  return (
    <div
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {showPreview && canPreview && (
        <div
          className="fixed z-[100] bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden pointer-events-none"
          style={{
            left: Math.min(position.x + 12, window.innerWidth - 360),
            top: Math.min(position.y, window.innerHeight - 400),
            width: 340,
            height: 380,
          }}
        >
          <div className="p-2 bg-gray-50 border-b border-gray-200 text-sm font-medium text-gray-700 truncate">
            {resource?.title}
          </div>
          <div className="p-2 h-[340px] bg-gray-100 flex items-center justify-center overflow-hidden">
            {canPreviewPdf && (
              <iframe
                src={`${previewUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                title="Preview"
                className="w-full h-full border-0"
              />
            )}
            {canPreviewImg && (
              <img
                src={previewUrl}
                alt={resource?.title}
                className="max-w-full max-h-full object-contain"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
