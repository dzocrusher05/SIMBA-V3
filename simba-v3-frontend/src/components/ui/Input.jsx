// src/components/ui/Input.jsx
export default function Input({ className = "", ...props }) {
  return (
    <input
      className={`block w-full h-11 px-3 rounded-xl border border-border bg-white placeholder:text-muted/70
                  focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-ink/20 transition ${className}`}
      {...props}
    />
  );
}
