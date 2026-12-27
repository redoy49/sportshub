import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { FcGoogle } from "react-icons/fc";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, ArrowLeft, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import useAxios from "../../hooks/useAxios";
import athletedHub from "../../assets/athletesHub.png";
import authIllustration from "../../assets/auth-illustration.svg";

const Register = () => {
  const { registerUserWithEmail, updateUserDetails, loginWithGoogle } =
    useAuth();
  const navigate = useNavigate();
  const axiosInstance = useAxios();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmittingSocial, setIsSubmittingSocial] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const handleRegister = async (data) => {
    try {
      await registerUserWithEmail(data.email, data.password);
      await updateUserDetails(data.fullName, null);
      await axiosInstance.post("/users", {
        name: data.fullName || "",
        email: data.email,
      });

      toast.success("Account created! Please sign in.");
      navigate("/login");
    } catch (err) {
      toast.error(err?.message || "Registration failed");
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
      navigate("/");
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
            Create your account
          </h1>
          <p className="text-sm text-ink-muted mt-1.5 mb-6">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-semibold hover:underline">
              Sign in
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
            <span className="text-xs text-ink-muted">or register with email</span>
            <hr className="flex-1 border-base-300" />
          </div>

          <form onSubmit={handleSubmit(handleRegister)} className="space-y-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-ink-muted">
                Full name
              </span>
              <input
                type="text"
                autoComplete="name"
                placeholder="Alex Rivera"
                {...register("fullName", { required: "Full name is required" })}
                className="w-full h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              {errors.fullName && (
                <p className="text-xs text-error">{errors.fullName.message}</p>
              )}
            </label>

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
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 6, message: "Minimum 6 characters" },
                  })}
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
              {isSubmitting ? "Creating account..." : "Create account"}
            </button>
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
              Join Narsingdi&apos;s sports community.
            </p>
            <p className="text-sm text-gray-400 leading-relaxed">
              Reserve hourly courts, unlock member pricing with coupons, and
              never miss a tournament announcement.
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
              Free player account registration
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-400 shrink-0" />
              Auto-upgrade to member on approval
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
};

export default Register;
