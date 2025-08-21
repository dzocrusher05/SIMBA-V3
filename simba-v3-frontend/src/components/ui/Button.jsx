// src/components/ui/Button.jsx
export default function Button({
  as: Comp = "button",
  className = "",
  ...props
}) {
  return (
    <Comp
      className={`inline-flex items-center justify-center h-11 px-4 rounded-xl shadow-soft border border-border
                  bg-white hover:bg-gray-50 active:scale-[.99] transition ${className}`}
      {...props}
    />
  );
}
