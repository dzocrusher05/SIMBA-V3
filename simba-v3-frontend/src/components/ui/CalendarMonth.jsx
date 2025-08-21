// src/components/ui/CalendarMonth.jsx
import { useMemo } from "react";

function atMidnight(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
function fmt(d) {
  return d.toISOString().slice(0, 10);
}
function parse(s) {
  const [y, m, dd] = s.split("-").map(Number);
  return new Date(y, m - 1, dd);
}
function isBetween(d, a, b) {
  if (!a || !b) return false;
  const x = atMidnight(d).getTime();
  return x >= atMidnight(a).getTime() && x <= atMidnight(b).getTime();
}

export default function CalendarMonth({
  month = new Date(),
  reservations = [], // [{start:'YYYY-MM-DD', end:'YYYY-MM-DD', ticket}]
  selectedRange = [null, null], // [Date|null, Date|null]
  onMonthChange,
  onPick, // (Date) => void
}) {
  const m0 = atMidnight(new Date(month.getFullYear(), month.getMonth(), 1));
  const startWeekdayMon0 = (m0.getDay() + 6) % 7; // Monday=0
  const calStart = addDays(m0, -startWeekdayMon0);
  const days = [...Array(42)].map((_, i) => addDays(calStart, i));
  const [selStart, selEnd] = selectedRange;

  const ranges = useMemo(
    () =>
      reservations.map((r) => ({
        start: parse(r.start),
        end: parse(r.end),
        ...r,
      })),
    [reservations]
  );

  const nextMonth = () =>
    onMonthChange?.(new Date(month.getFullYear(), month.getMonth() + 1, 1));
  const prevMonth = () =>
    onMonthChange?.(new Date(month.getFullYear(), month.getMonth() - 1, 1));

  const isReserved = (d) => ranges.some((r) => isBetween(d, r.start, r.end));

  const weekHead = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={prevMonth}
          className="px-3 py-1 rounded-lg border border-border hover:bg-gray-50"
        >
          ←
        </button>
        <div className="font-semibold">
          {m0.toLocaleString("id-ID", { month: "long", year: "numeric" })}
        </div>
        <button
          onClick={nextMonth}
          className="px-3 py-1 rounded-lg border border-border hover:bg-gray-50"
        >
          →
        </button>
      </div>

      <div className="grid grid-cols-7 text-center text-xs text-muted mb-1">
        {weekHead.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((d, i) => {
          const inMonth = d.getMonth() === month.getMonth();
          const reserved = isReserved(d);
          const inSel = isBetween(d, selStart, selEnd);
          const isStart =
            selStart &&
            atMidnight(d).getTime() === atMidnight(selStart).getTime();
          const isEnd =
            selEnd && atMidnight(d).getTime() === atMidnight(selEnd).getTime();

          let cls =
            "h-9 rounded-lg border text-sm flex items-center justify-center select-none ";
          cls += inMonth
            ? "border-border "
            : "border-transparent text-muted/50 ";
          if (reserved) cls += "bg-red-50 border-red-200 text-red-700 ";
          if (inSel) cls += "bg-ink/10 ";
          if (isStart || isEnd) cls += "ring-2 ring-ink/40 ";

          return (
            <button
              key={i}
              type="button"
              onClick={() => onPick?.(d)}
              className={cls + "hover:bg-gray-50"}
              title={reserved ? "Sudah terjadwal" : ""}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>

      {reservations.length > 0 && (
        <div className="mt-3 text-xs text-muted">
          <div className="font-medium text-graphite/80 mb-1">
            Jadwal terbooking:
          </div>
          <div className="space-y-1">
            {reservations.map((r, i) => (
              <div
                key={i}
                className="flex items-center justify-between border rounded-lg px-2 py-1"
              >
                <span>
                  {r.start} → {r.end}
                </span>
                <span className="text-muted">{r.ticket}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
