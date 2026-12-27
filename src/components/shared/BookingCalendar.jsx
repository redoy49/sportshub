import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const toISO = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const parseISO = (iso) => {
  const [y, m, d] = (iso || "").split("-").map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
};

const BookingCalendar = ({ value, onChange }) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayISO = toISO(today);

  const selectedDate = parseISO(value);
  const [viewYear, setViewYear] = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth());

  // Sync visible month whenever the selected value changes externally (e.g. Reset)
  useEffect(() => {
    const next = parseISO(value);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }, [value]);

  const isCurrentMonth =
    viewYear === today.getFullYear() && viewMonth === today.getMonth();

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  // Build 35 or 42 cell grid (leading + current + trailing days)
  const cells = [];
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const d = new Date(viewYear, viewMonth - 1, daysInPrevMonth - i);
    cells.push({ date: d, outside: true });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(viewYear, viewMonth, day);
    cells.push({ date: d, outside: false });
  }
  const trailingCount = cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7);
  for (let day = 1; day <= trailingCount; day++) {
    const d = new Date(viewYear, viewMonth + 1, day);
    cells.push({ date: d, outside: true });
  }

  const goPrevMonth = () => {
    if (isCurrentMonth) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelect = (cellDate, disabled) => {
    if (disabled) return;
    onChange(toISO(cellDate));
    setViewYear(cellDate.getFullYear());
    setViewMonth(cellDate.getMonth());
  };

  return (
    <div className="rounded-2xl border border-base-300 bg-white p-4 shadow-xs">
      {/* Month / Year header */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={goPrevMonth}
          disabled={isCurrentMonth}
          aria-label="Previous month"
          className="w-8 h-8 rounded-full flex items-center justify-center text-base-content hover:bg-base-200 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <p className="font-display text-sm sm:text-base font-bold text-base-content tabular-nums">
          {MONTHS[viewMonth]}{" "}
          <span className="text-ink-muted font-medium">{viewYear}</span>
        </p>

        <button
          type="button"
          onClick={goNextMonth}
          aria-label="Next month"
          className="w-8 h-8 rounded-full flex items-center justify-center text-base-content hover:bg-base-200 transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Weekday labels */}
      <div className="grid grid-cols-7 gap-1 mb-2 text-center">
        {WEEKDAYS.map((day) => (
          <span
            key={day}
            className="text-xs font-medium text-ink-muted py-1"
          >
            {day}
          </span>
        ))}
      </div>

      {/* Day buttons */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {cells.map(({ date, outside }) => {
          const iso = toISO(date);
          const isPast = date < today;
          const isSelected = iso === value;
          const isToday = iso === todayISO;
          const disabled = isPast;

          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              aria-label={date.toDateString()}
              aria-pressed={isSelected}
              onClick={() => handleSelect(date, disabled)}
              className={`relative w-9 h-9 sm:w-10 sm:h-10 mx-auto rounded-full text-xs sm:text-sm tabular-nums transition flex flex-col items-center justify-center ${
                isSelected
                  ? "bg-primary text-white font-semibold shadow-xs cursor-pointer"
                  : disabled
                  ? "text-ink-muted/30 cursor-not-allowed"
                  : outside
                  ? "text-ink-muted/45 hover:bg-base-200 cursor-pointer"
                  : "text-base-content font-medium hover:bg-club-100 hover:text-primary cursor-pointer"
              }`}
            >
              <span>{date.getDate()}</span>
              {isToday && (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-1 w-1 h-1 rounded-full ${
                    isSelected ? "bg-white" : "bg-primary"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BookingCalendar;
