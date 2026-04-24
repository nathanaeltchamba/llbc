"use client";

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmText = "Delete",
  cancelText = "Cancel",
  danger = true,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: "rgba(0, 0, 0, 0.6)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md p-6 animate-in"
        style={{
          background: "var(--card-bg)",
          border: "1px solid var(--card-border)",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.4)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon + Title */}
        <div className="flex items-start gap-4 mb-4">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 text-2xl"
            style={{
              background: danger ? "rgba(239, 68, 68, 0.15)" : "rgba(232, 184, 75, 0.15)",
            }}
          >
            {danger ? "⚠️" : "❓"}
          </div>
          <div className="flex-1">
            <h3
              className="text-lg font-black uppercase tracking-wide mb-2"
              style={{ color: "var(--text-primary)" }}
            >
              {title}
            </h3>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              {message}
            </p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 justify-end mt-6">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full text-xs font-semibold tracking-widest uppercase transition-colors hover:border-[#e8b84b] cursor-pointer"
            style={{
              border: "1px solid var(--border-color)",
              color: "var(--text-secondary)",
            }}
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`px-5 py-2 rounded-full text-xs font-bold tracking-widest uppercase transition-colors cursor-pointer ${
              danger
                ? "bg-red-500 text-white hover:bg-red-400"
                : "bg-[#e8b84b] text-[#0a1628] hover:bg-[#f5d07a]"
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}