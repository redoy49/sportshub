import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  confirmPasswordReset,
  verifyPasswordResetCode,
} from "firebase/auth";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import { auth } from "../../firebase/firebase.config";
import athletedHub from "../../assets/athletesHub.png";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get("oobCode") || "";

  const [status, setStatus] = useState("verifying"); // verifying | ready | success | invalid
  const [accountEmail, setAccountEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!oobCode) {
      setStatus("invalid");
      setErrorMsg("Reset link is missing or incomplete.");
      return;
    }

    let cancelled = false;
    verifyPasswordResetCode(auth, oobCode)
      .then((email) => {
        if (cancelled) return;
        setAccountEmail(email);
        setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("invalid");
        setErrorMsg("This reset link has expired or was already used.");
      });

    return () => {
      cancelled = true;
    };
  }, [oobCode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      return toast.error("Password must be at least 6 characters");
    }
    if (password !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    try {
      setSubmitting(true);
      await confirmPasswordReset(auth, oobCode, password);
      setStatus("success");
      toast.success("Password updated successfully");
    } catch {
      toast.error("Could not reset password. Request a new link.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      className="min-h-screen flex items-center justify-center px-4 py-10"
      style={{
        backgroundImage:
          "linear-gradient(155deg, #fbfbf9 0%, #f1f6ec 55%, #e5f0d9 100%)",
      }}
    >
      <div className="w-full max-w-md rounded-3xl border border-base-300 shadow-sm bg-white p-7 sm:p-9">
        <div className="flex items-center justify-between gap-4 mb-7">
          <Link to="/" aria-label="SportsHub home">
            <img src={athletedHub} alt="SportsHub" className="h-7 w-auto" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-primary transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Sign in
          </Link>
        </div>

        {status === "verifying" && (
          <div className="py-10 flex flex-col items-center text-center gap-3">
            <Loader2 className="w-7 h-7 text-primary animate-spin" />
            <p className="text-sm text-ink-muted">Verifying your reset link…</p>
          </div>
        )}

        {status === "invalid" && (
          <div className="space-y-4">
            <div className="w-11 h-11 rounded-2xl bg-error/10 text-error flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-base-content">
                Link unavailable
              </h1>
              <p className="text-sm text-ink-muted mt-1.5">{errorMsg}</p>
            </div>
            <Link
              to="/login"
              className="w-full h-11 rounded-full club-btn-primary text-sm font-semibold flex items-center justify-center"
            >
              Back to sign in
            </Link>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-4">
            <div className="w-11 h-11 rounded-2xl bg-club-100 text-primary flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-base-content">
                Password updated
              </h1>
              <p className="text-sm text-ink-muted mt-1.5">
                You can now sign in to SportsHub with your new password.
              </p>
            </div>
            <Link
              to="/login"
              className="w-full h-11 rounded-full club-btn-primary text-sm font-semibold flex items-center justify-center"
            >
              Go to sign in
            </Link>
          </div>
        )}

        {status === "ready" && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-base-content">
                Set a new password
              </h1>
              <p className="text-sm text-ink-muted mt-1.5 break-all">
                Account:{" "}
                <span className="font-medium text-base-content">
                  {accountEmail}
                </span>
              </p>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-ink-muted">
                New password
              </span>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 px-3.5 pr-11 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-base-content cursor-pointer"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-ink-muted">
                Confirm password
              </span>
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                required
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-full club-btn-primary text-sm font-semibold cursor-pointer mt-2 disabled:opacity-60"
            >
              {submitting ? "Updating..." : "Update password"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
};

export default ResetPassword;
