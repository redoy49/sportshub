import { useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const CHART_COLORS = [
  "#4f8a4f",
  "#78ad62",
  "#a8cf83",
  "#dff2b0",
  "#0f172a",
  "#64748b",
];

const AdminCharts = ({ bookings = [] }) => {
  const safeBookings = useMemo(
    () => (Array.isArray(bookings) ? bookings : []),
    [bookings]
  );

  // Bookings by Court / Sport
  const byCourtData = useMemo(() => {
    const counts = new Map();
    for (const b of safeBookings) {
      const key = (b.courtName || "Other").trim();
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [safeBookings]);

  // Peak Hours / Popular Time Slots
  const peakHoursData = useMemo(() => {
    const counts = new Map();
    for (const b of safeBookings) {
      const list = Array.isArray(b.slots) ? b.slots : [];
      for (const slot of list) {
        if (!slot) continue;
        counts.set(slot, (counts.get(slot) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([slot, count]) => ({ slot, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [safeBookings]);

  return (
    <div className="grid lg:grid-cols-12 gap-5 items-stretch">
      {/* Bookings by Court Donut Chart */}
      <div className="lg:col-span-5 club-card p-5 sm:p-6 flex flex-col">
        <div className="mb-4">
          <h3 className="font-display text-lg font-semibold text-base-content">
            Bookings by court
          </h3>
          <p className="text-xs text-ink-muted">
            Distribution of reservations across courts
          </p>
        </div>

        {byCourtData.length === 0 ? (
          <div className="flex-1 min-h-[220px] flex items-center justify-center border border-dashed border-base-300 rounded-xl text-sm text-ink-muted">
            No booking data yet.
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between gap-4">
            <div className="relative h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={byCourtData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {byCourtData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => [`${val} bookings`, "Count"]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8e2",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-2xl font-bold text-base-content tabular-nums">
                  {safeBookings.length}
                </span>
                <span className="text-[11px] text-ink-muted">total</span>
              </div>
            </div>

            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              {byCourtData.map((entry, idx) => (
                <li
                  key={entry.name}
                  className="flex items-center justify-between gap-2 min-w-0"
                >
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          CHART_COLORS[idx % CHART_COLORS.length],
                      }}
                    />
                    <span className="truncate text-base-content/85">
                      {entry.name}
                    </span>
                  </span>
                  <span className="font-semibold text-base-content tabular-nums shrink-0">
                    {entry.value}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Peak Hours Bar Chart */}
      <div className="lg:col-span-7 club-card p-5 sm:p-6 flex flex-col">
        <div className="mb-4">
          <h3 className="font-display text-lg font-semibold text-base-content">
            Popular time slots
          </h3>
          <p className="text-xs text-ink-muted">
            Most requested playing hours across all bookings
          </p>
        </div>

        {peakHoursData.length === 0 ? (
          <div className="flex-1 min-h-[240px] flex items-center justify-center border border-dashed border-base-300 rounded-xl text-sm text-ink-muted">
            No slot activity recorded yet.
          </div>
        ) : (
          <div className="flex-1 min-h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={peakHoursData}
                margin={{ top: 8, right: 12, left: -18, bottom: 8 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8e2"
                />
                <XAxis
                  dataKey="slot"
                  tick={{ fontSize: 11, fill: "#52605b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#52605b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(val) => [`${val} bookings`, "Booked"]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8e2",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="count"
                  fill="#4f8a4f"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCharts;
