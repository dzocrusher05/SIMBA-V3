// src/components/ui/Modal.jsx
export default function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="absolute inset-x-0 top-16 mx-auto max-w-2xl px-4">
        <div className="bg-white border border-border rounded-2xl shadow-soft overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <div className="font-semibold">{title}</div>
            <button
              onClick={onClose}
              className="text-sm text-muted hover:underline"
            >
              Tutup
            </button>
          </div>
          <div className="p-4">{children}</div>
          {footer && (
            <div className="px-4 py-3 border-t border-border">{footer}</div>
          )}
        </div>
      </div>
    </div>
  );
}
