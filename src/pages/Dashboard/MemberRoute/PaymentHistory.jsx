import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LayoutGrid, Table2 } from "lucide-react";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useAuth from "../../../hooks/useAuth";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { formatCurrency, formatDateTime } from "../../../utils/formatters";

const PaymentHistory = () => {
  const [isCardView, setIsCardView] = useState(false);
  const axiosSecure = useAxiosSecure();
  const { user } = useAuth();

  const {
    data: payments = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["payments", user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get("/payments", {
        params: { email: user.email },
      });
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-base-content">
            Payment history
          </h1>
          <p className="text-sm text-ink-muted tabular-nums">
            {payments.length} {payments.length === 1 ? "receipt" : "receipts"}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl border border-base-300 bg-base-200/70 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setIsCardView(false)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              !isCardView
                ? "bg-white text-base-content shadow-xs"
                : "text-ink-muted hover:text-base-content"
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            Table
          </button>
          <button
            type="button"
            onClick={() => setIsCardView(true)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              isCardView
                ? "bg-white text-base-content shadow-xs"
                : "text-ink-muted hover:text-base-content"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Cards
          </button>
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner inline />
      ) : isError ? (
        <div className="club-card p-8 text-center text-sm text-error">
          Failed to load payment history.
        </div>
      ) : payments.length === 0 ? (
        <div className="club-card p-10 text-center text-sm text-ink-muted">
          No payments recorded yet.
        </div>
      ) : isCardView ? (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {payments.map((pay, index) => (
            <article key={pay._id} className="club-card p-5 flex flex-col gap-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-ink-muted tabular-nums">
                  Payment #{index + 1}
                </span>
                <span className="px-2.5 py-0.5 text-xs rounded-full bg-accent text-accent-content font-semibold capitalize">
                  {pay.status || "paid"}
                </span>
              </div>

              <p className="font-display text-2xl font-bold text-primary tabular-nums">
                {formatCurrency(pay.amount)}
              </p>

              <dl className="space-y-1.5 text-xs text-ink-muted pt-2 border-t border-base-200">
                <div>
                  <dt className="font-medium text-base-content/70">Booking ID</dt>
                  <dd className="break-all font-mono">{pay.bookingId || "—"}</dd>
                </div>
                <div>
                  <dt className="font-medium text-base-content/70">Transaction</dt>
                  <dd className="break-all font-mono">
                    {pay.paymentIntentId || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-base-content/70">Paid at</dt>
                  <dd className="tabular-nums">{formatDateTime(pay.paidAt)}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="Payment history table"
          className="club-table-wrap"
        >
          <table className="table w-full">
            <thead className="bg-base-200/80 text-base-content/80 text-xs uppercase tracking-wide sticky top-0 z-10">
              <tr>
                <th>#</th>
                <th>Booking ID</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Transaction</th>
                <th>Paid at</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((pay, index) => (
                <tr key={pay._id} className="hover:bg-club-50/70 transition-colors">
                  <td className="text-ink-muted tabular-nums">{index + 1}</td>
                  <td className="font-mono text-xs text-base-content break-all min-w-[140px]">
                    {pay.bookingId || "—"}
                  </td>
                  <td className="text-primary font-semibold tabular-nums whitespace-nowrap">
                    {formatCurrency(pay.amount)}
                  </td>
                  <td>
                    <span className="px-2.5 py-1 text-xs rounded-full bg-accent text-accent-content font-semibold capitalize whitespace-nowrap">
                      {pay.status || "paid"}
                    </span>
                  </td>
                  <td className="font-mono text-xs text-ink-muted break-all min-w-[160px]">
                    {pay.paymentIntentId || "—"}
                  </td>
                  <td className="text-ink-muted text-xs tabular-nums whitespace-nowrap">
                    {formatDateTime(pay.paidAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PaymentHistory;
