// src/components/common/StatusBadge.jsx
const variants = {
  tersedia: "bg-green-50 text-green-700 border-green-200",
  dipinjam: "bg-yellow-50 text-yellow-700 border-yellow-200",
  overdue: "bg-red-50 text-red-700 border-red-200",
  pengajuan: "bg-blue-50 text-blue-700 border-blue-200",
};
export default function StatusBadge({ status }) {
  const cls = variants[status] || "bg-gray-50 text-gray-700 border-gray-200";
  return (
    <span
      className={`inline-flex items-center h-7 px-3 rounded-full border text-xs ${cls}`}
    >
      {status}
    </span>
  );
}
