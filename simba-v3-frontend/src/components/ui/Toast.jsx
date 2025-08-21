// src/components/ui/Toast.jsx
export default function ToastViewport({ toasts = [], onClose }) {
  return (
    <div className="fixed z-[100] bottom-4 right-4 flex flex-col gap-2 w-[min(92vw,360px)]">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={[
            "rounded-xl shadow-lg border px-4 py-3 bg-white",
            t.variant === "success" ? "border-green-200" : "",
            t.variant === "error" ? "border-red-200" : "",
            t.variant === "warning" ? "border-yellow-200" : "",
          ].join(" ")}
        >
          <div className="flex items-start gap-2">
            <div
              className={[
                "mt-1 w-2 h-2 rounded-full",
                t.variant === "success" ? "bg-green-500" : "",
                t.variant === "error" ? "bg-red-500" : "",
                t.variant === "warning" ? "bg-yellow-500" : "",
                !["success", "error", "warning"].includes(t.variant)
                  ? "bg-ink/60"
                  : "",
              ].join(" ")}
            />
            <div className="flex-1">
              {t.title && <div className="font-medium text-sm">{t.title}</div>}
              {t.description && (
                <div className="text-xs text-muted">{t.description}</div>
              )}
            </div>
            <button
              className="text-xs text-muted hover:text-ink"
              onClick={() => onClose?.(t.id)}
              aria-label="Close"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
