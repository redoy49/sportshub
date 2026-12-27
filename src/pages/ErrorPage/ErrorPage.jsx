import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import errorSvg from "../../assets/404sportshub.svg";

const ErrorPage = () => {
  return (
    <section
      className="min-h-screen flex items-center justify-center px-4 py-16"
      style={{
        backgroundImage:
          "linear-gradient(160deg, #fbfbf9 0%, #f1f6ec 55%, #e5f0d9 100%)",
      }}
    >
      <div className="club-card max-w-lg w-full p-8 sm:p-10 text-center">
        <img
          src={errorSvg}
          alt="Page not found illustration"
          className="mb-8 w-full max-w-[260px] mx-auto"
        />

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-base-content">
          Page not found
        </h1>

        <p className="mt-3 text-sm sm:text-base text-ink-muted leading-relaxed">
          The page you tried to visit does not exist or may have moved.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 club-btn-primary text-sm font-semibold rounded-full py-2.5 px-5"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>
          <Link
            to="/support"
            className="inline-flex items-center text-sm font-medium rounded-full py-2.5 px-5 border border-base-300 bg-white text-base-content hover:border-primary/50 transition"
          >
            Contact support
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ErrorPage;
