import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { FcGoogle } from "react-icons/fc";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, ArrowLeft, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import useAxios from "../../hooks/useAxios";
import athletedHub from "../../assets/athletesHub.png";
import authIllustration from "../../assets/auth-illustration.svg";

const Login = () => {
  const { loginWithGoogle, loginUserWithEmail } = useAuth();
  const axiosInstance = useAxios();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard";

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmittingSocial, setIsSubmittingSocial] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm();

  const fillDemoAdmin = () => {
    setValue("email", "superadmin@gmail.com", { shouldValidate: true });
    setValue("password", "superadmin", { shouldValidate: true });
  };

  const onSubmit = async (data) => {
    try {
      const cred = await loginUserWithEmail(data.email, data.password);
      await axiosInstance.post("/users", {
        name: cred?.user?.displayName || "",
        email: data.email,
        image: cred?.user?.photoURL || "",
      });
      toast.success("Welcome back!");
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err?.message || "Sign in failed");
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsSubmittingSocial(true);
      const result = await loginWithGoogle();
      await axiosInstance.post("/users", {
        name: result?.user?.displayName || "",
        email: result?.user?.email,
        image: result?.user?.photoURL || "",
      });
      toast.success("Signed in with Google");
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err?.message || "Google sign-in failed");
    } finally {
      setIsSubmittingSocial(false);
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
      <div className="w-full max-w-4xl grid md:grid-cols-[1.05fr_0.95fr] rounded-3xl overflow-hidden border border-base-300 shadow-sm bg-white">
        {/* Form Pane */}
        <div className="p-7 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center justify-between gap-4 mb-8">
            <Link to="/" aria-label="SportsHub home">
              <img src={athletedHub} alt="SportsHub" className="h-7 w-auto" />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-primary transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </Link>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-base-content">
            Welcome back
          </h1>
          <p className="text-sm text-ink-muted mt-1.5 mb-6">
            New to SportsHub?{" "}
            <Link
              to="/register"
              className="text-primary font-semibold hover:underline"
            >
              Create an account
            </Link>
          </p>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isSubmittingSocial}
            className="w-full h-11 rounded-full border border-base-300 bg-base-100 hover:bg-base-200 transition text-sm font-medium text-base-content flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
          >
            <FcGoogle size={19} />
            {isSubmittingSocial ? "Connecting..." : "Continue with Google"}
          </button>

          <div className="flex items-center my-5 gap-3">
            <hr className="flex-1 border-base-300" />
            <span className="text-xs text-ink-muted">or sign in with email</span>
            <hr className="flex-1 border-base-300" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-ink-muted">
                Email address
              </span>
              <input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register("email", { required: "Email is required" })}
                className="w-full h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              {errors.email && (
                <p className="text-xs text-error">{errors.email.message}</p>
              )}
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-ink-muted">
                Password
              </span>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register("password", { required: "Password is required" })}
                  className="w-full h-11 px-3.5 pr-11 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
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
              {errors.password && (
                <p className="text-xs text-error">{errors.password.message}</p>
              )}
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 rounded-full club-btn-primary text-sm font-semibold cursor-pointer mt-2"
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
            </button>

            <div className="pt-2 flex items-center justify-between gap-2 text-xs text-ink-muted">
              <span className="truncate">
                Demo Super Admin:{" "}
                <strong className="text-base-content">
                  superadmin@gmail.com
                </strong>
              </span>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="px-3 py-1 rounded-full border border-base-300 bg-base-100 hover:bg-club-100 hover:border-club-200 hover:text-primary font-semibold transition cursor-pointer shrink-0"
              >
                Auto-fill
              </button>
            </div>
          </form>
        </div>

        {/* Visual Side Panel */}
        <div className="hidden md:flex flex-col justify-between p-9 text-gray-200 bg-[#0f172a] relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-green-500/20 blur-[110px]"
          />
          <div className="relative z-10 space-y-2">
            <p className="font-display text-2xl font-bold text-white leading-snug">
              Ready for your next rally?
            </p>
            <p className="text-sm text-gray-400 leading-relaxed">
              Manage upcoming bookings, payment history, and club announcements
              from one dashboard.
            </p>
          </div>
          <img
            src={authIllustration}
            alt="SportsHub illustration"
            className="relative z-10 w-full max-w-[240px] mx-auto opacity-95"
          />
          <ul className="relative z-10 space-y-2 text-xs text-gray-300">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-400 shrink-0" />
              Live hourly slot reservations
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-400 shrink-0" />
              Pay only after admin approval
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
};

export default Login;
