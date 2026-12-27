import { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Download } from "lucide-react";
import { formatCurrency } from "../../../utils/formatters";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const RevenueChart = ({ bookings = [] }) => {
  const chartData = useMemo(() => {
    const totals = MONTHS.map((month) => ({ month, revenue: 0 }));
    for (const booking of bookings) {
      const date = new Date(booking?.date);
      if (Number.isNaN(date.getTime())) continue;
      totals[date.getMonth()].revenue += Number(booking?.price || 0);
    }
    return totals;
  }, [bookings]);

  const hasData = chartData.some((d) => d.revenue > 0);

  const handleExportCSV = () => {
    const rows = ["Month,Revenue", ...chartData.map((d) => `${d.month},${d.revenue}`)];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sportshub-monthly-revenue.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="club-card p-5 sm:p-6 h-full flex flex-col">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-base-content">
            Monthly booking revenue
          </h3>
          <p className="text-xs text-ink-muted">
            Calculated live from recorded bookings
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          disabled={!hasData}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-1.5 rounded-full border border-base-300 bg-white text-base-content hover:border-primary/50 disabled:opacity-40 cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          CSV
        </button>
      </div>

      {!hasData ? (
        <div className="flex-1 min-h-[240px] flex items-center justify-center border border-dashed border-base-300 rounded-xl text-sm text-ink-muted">
          No booking revenue recorded yet.
        </div>
      ) : (
        <div className="flex-1 min-h-[260px]">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="clubRevenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f8a4f" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#4f8a4f" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8e2" vertical={false} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#526056", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#526056", fontSize: 12 }}
                tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)}
              />
              <Tooltip
                formatter={(v) => [formatCurrency(v), "Revenue"]}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #dfe5d8",
                  boxShadow: "0 4px 16px -6px rgb(20 28 22 / 0.12)",
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#4f8a4f"
                strokeWidth={2.5}
                fill="url(#clubRevenueFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default RevenueChart;
