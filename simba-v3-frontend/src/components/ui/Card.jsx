// src/components/ui/Card.jsx
export default function Card({ className = "", children }) {
  return (
    <div
      className={`block w-full bg-white border border-border rounded-2xl shadow-soft ${className}`}
    >
      {children}
    </div>
  );
}
