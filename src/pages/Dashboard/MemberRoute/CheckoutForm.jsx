import { useEffect, useState } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Link, useParams, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  CreditCard,
  Lock,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import DashboardSkeleton from "../../../components/shared/DashboardSkeleton";
import { formatCurrency, formatDate } from "../../../utils/formatters";

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: "15px",
      color: "#1a231c",
      fontFamily: "Figtree, system-ui, sans-serif",
      "::placeholder": {
        color: "#7a887d",
      },
    },
    invalid: {
      color: "#bf3b2e",
      iconColor: "#bf3b2e",
    },
  },
};

const CheckoutForm = () => {
  const [clientSecret, setClientSecret] = useState("");
  const [booking, setBooking] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [loading, setLoading] = useState(false);

  const stripe = useStripe();
  const elements = useElements();
  const queryClient = useQueryClient();
  const { isAuthLoading } = useAuth();
  const axiosSecure = useAxiosSecure();
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBooking = async () => {
      if (!id) return;
      setFetching(true);
      setFetchError(false);
      try {
        const res = await axiosSecure.get(`/bookings/approved/${id}`);
        setBooking(res.data);
      } catch {
        setFetchError(true);
        toast.error("Failed to load booking");
      } finally {
        setFetching(false);
      }
    };
    fetchBooking();
  }, [axiosSecure, id]);

  useEffect(() => {
    if (!booking) return;

    const createPaymentIntent = async () => {
      try {
        const amount = Number(booking.price) * 100;
        const res = await axiosSecure.post("/create-payment-intent", {
          amountInCents: amount,
          bookingId: booking._id,
          userEmail: booking.userEmail,
        });
        setClientSecret(res.data.clientSecret);
      } catch {
        toast.error("Payment initialization failed");
      }
    };

    createPaymentIntent();
  }, [booking, axiosSecure]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements || !clientSecret) {
      return toast.error("Payment not ready");
    }

    setLoading(true);
    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: elements.getElement(CardElement),
            billing_details: { email: booking.userEmail },
          },
        }
      );

      if (error) {
        toast.error(error.message);
        setLoading(false);
        return;
      }

      if (paymentIntent.status === "succeeded") {
        await axiosSecure.post("/save-payment", {
          amount: booking.price,
          bookingId: booking._id,
          userEmail: booking.userEmail,
          paymentIntentId: paymentIntent.id,
          status: paymentIntent.status,
          paidAt: new Date(),
        });

        queryClient.invalidateQueries({ queryKey: ["approved-bookings"] });
        queryClient.invalidateQueries({ queryKey: ["confirmed-bookings"] });
        queryClient.invalidateQueries({ queryKey: ["payments"] });
        toast.success("Payment confirmed");
        navigate("/dashboard/confirmed-bookings");
      }
    } catch {
      toast.error("Payment failed");
    }
    setLoading(false);
  };

  if (isAuthLoading || fetching) return <DashboardSkeleton rows={3} />;

  if (fetchError || !booking) {
    return (
      <div className="max-w-xl club-card p-8 text-center space-y-4">
        <div className="w-11 h-11 rounded-2xl bg-error/10 text-error flex items-center justify-center mx-auto">
          <AlertCircle className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold text-base-content">
            Booking unavailable
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            This booking may already be paid or no longer approved.
          </p>
        </div>
        <Link
          to="/dashboard/approved-bookings"
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full club-btn-primary text-xs font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to approved bookings
        </Link>
      </div>
    );
  }

  const slots = Array.isArray(booking.slots) ? booking.slots : [];

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <Link
          to="/dashboard/approved-bookings"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-primary transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to approved bookings
        </Link>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-base-content">
            Complete payment
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Confirm your card details to lock in this court session.
          </p>
        </div>
      </div>

      {/* 2-Column Checkout Layout */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Left: Card Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 club-card p-6 sm:p-7 space-y-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-base-content">
                  Card payment
                </h2>
                <p className="text-xs text-ink-muted">Powered by Stripe</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-base-100 border border-base-300 text-[11px] font-medium text-ink-muted shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              Encrypted
            </span>
          </div>

          {/* Billing Email */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-ink-muted">Billing email</p>
            <div className="h-11 px-4 rounded-xl border border-base-200 bg-base-100 flex items-center text-sm text-base-content/85 truncate">
              {booking.userEmail}
            </div>
          </div>

          {/* Card Input */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-ink-muted">Card details</p>
            <div className="border border-base-300 bg-white rounded-xl px-4 py-3.5 shadow-xs focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition">
              <CardElement options={CARD_ELEMENT_OPTIONS} />
            </div>
          </div>

          <button
            type="submit"
            disabled={!stripe || loading || !clientSecret}
            className="w-full h-11 rounded-full club-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Lock className="w-4 h-4" />
            {loading
              ? "Processing payment..."
              : `Pay ${formatCurrency(booking.price)}`}
          </button>

          <p className="text-center text-xs text-ink-muted">
            Your card information is processed securely by Stripe and never
            stored on our servers.
          </p>
        </form>

        {/* Right: Soft Pine Receipt Summary */}
        <aside
          className="lg:col-span-5 rounded-3xl border border-club-200 p-6 sm:p-7 space-y-5"
          style={{
            backgroundImage:
              "linear-gradient(155deg, #f3f9ec 0%, #ffffff 68%)",
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-ink-muted">
                Booking summary
              </p>
              <h2 className="font-display text-xl font-bold text-base-content mt-1">
                {booking.courtName || "Court session"}
              </h2>
            </div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-accent text-accent-content text-[11px] font-semibold shrink-0">
              Approved
            </span>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-ink-muted">
                <CalendarDays className="w-4 h-4 text-primary shrink-0" />
                Date
              </span>
              <span className="font-medium text-base-content tabular-nums">
                {formatDate(booking.date)}
              </span>
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 text-ink-muted">
                <Clock className="w-4 h-4 text-primary shrink-0" />
                Time slots ({slots.length})
              </span>
              {slots.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pl-6">
                  {slots.map((slot) => (
                    <span
                      key={slot}
                      className="px-2.5 py-1 rounded-full bg-white border border-club-200 text-xs font-medium text-base-content tabular-nums"
                    >
                      {slot}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-ink-muted pl-6">Not specified</p>
              )}
            </div>
          </div>

          <div className="border-t border-dashed border-club-200 pt-4 space-y-2.5">
            <div className="flex items-center justify-between text-sm text-ink-muted">
              <span>Court fee</span>
              <span className="tabular-nums font-medium text-base-content">
                {formatCurrency(booking.price)}
              </span>
            </div>
            <div className="flex items-baseline justify-between pt-2 border-t border-base-200/80">
              <span className="text-sm font-semibold text-base-content">
                Total due
              </span>
              <span className="font-display text-3xl font-bold text-primary tabular-nums">
                {formatCurrency(booking.price)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CheckoutForm;
