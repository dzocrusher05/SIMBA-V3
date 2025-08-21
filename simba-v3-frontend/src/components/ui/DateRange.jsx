// src/components/ui/DateRange.jsx
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/flatpickr.css";

export default function DateRange({ value, onChange, className = "" }) {
  return (
    <Flatpickr
      options={{ mode: "range", dateFormat: "Y-m-d" }}
      value={value}
      onChange={onChange}
      className={`w-full h-11 px-3 rounded-xl border border-border bg-white focus:outline-none focus:ring-2 focus:ring-ink/10 ${className}`}
      placeholder="Pilih rentang tanggal"
    />
  );
}
