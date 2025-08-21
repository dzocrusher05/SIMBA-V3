// src/components/ui/Field.jsx
export default function Field({ label, hint, className = "", children }) {
  return (
    <div className={`space-y-1 ${className}`}>
      {label && (
        <div className="text-[13px] font-medium text-graphite/90 tracking-tight">
          {label}
        </div>
      )}
      {children}
      {hint && <div className="text-[12px] text-muted">{hint}</div>}
    </div>
  );
}
