import { useEffect, useState } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useParams, useNavigate } from "react-router";
import { ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { formatCurrency, formatDate } from "../../../utils/formatters";

const CheckoutForm = () => {
  const [clientSecret, setClientSecret] = useState("");
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);

  const stripe = useStripe();
  const elements = useElements();
  const { isAuthLoading } = useAuth();
  const axiosSecure = useAxiosSecure();
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBooking = async () => {
      if (!id) return;
      try {
        const res = await axiosSecure.get(`/bookings/approved/${id}`);
        setBooking(res.data);
      } catch {
        toast.error("Failed to load booking");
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

        toast.success("Payment successful");
        navigate("/dashboard/confirmed-bookings");
      }
    } catch {
      toast.error("Payment failed");
    }
    setLoading(false);
  };

  if (isAuthLoading || !booking) return <LoadingSpinner inline />;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-base-content">
          Complete payment
        </h1>
        <p className="text-sm text-ink-muted">
          Secure checkout powered by Stripe.
        </p>
      </div>

      {/* Booking Summary Bento */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="club-card p-4">
          <p className="text-xs text-ink-muted">Court</p>
          <p className="font-display text-base font-semibold text-base-content mt-1 truncate">
            {booking.courtName || "—"}
          </p>
        </div>
        <div className="club-card p-4">
          <p className="text-xs text-ink-muted">Date</p>
          <p className="font-medium text-base-content mt-1 tabular-nums text-sm">
            {formatDate(booking.date)}
          </p>
        </div>
        <div className="club-card p-4">
          <p className="text-xs text-ink-muted">Slots</p>
          <p className="font-medium text-base-content mt-1 text-sm">
            {booking.slots?.join(", ") || "N/A"}
          </p>
        </div>
        <div className="club-card-dark p-4">
          <p className="text-xs text-neutral-content/70">Total due</p>
          <p className="font-display text-xl font-bold text-accent mt-1 tabular-nums">
            {formatCurrency(booking.price)}
          </p>
        </div>
      </div>

      {/* Card Form */}
      <form onSubmit={handleSubmit} className="club-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-base-content">
            Card details
          </h2>
          <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
            Encrypted
          </span>
        </div>

        <div className="border border-base-300 bg-white rounded-xl p-4 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
          <CardElement />
        </div>

        <button
          type="submit"
          disabled={!stripe || loading || !clientSecret}
          className="w-full h-11 rounded-full club-btn-primary text-sm font-semibold cursor-pointer"
        >
          {loading ? "Processing..." : `Pay ${formatCurrency(booking.price)}`}
        </button>
      </form>
    </div>
  );
};

export default CheckoutForm;
