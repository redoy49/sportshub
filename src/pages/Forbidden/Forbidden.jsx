import { Link } from "react-router";
import { ShieldOff, ArrowLeft } from "lucide-react";

const Forbidden = () => {
  return (
    <section className="min-h-[80vh] flex items-center justify-center px-4 py-24 bg-base-100">
      <div className="club-card max-w-md w-full p-8 sm:p-10 text-center">
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-error/10 border border-error/20 flex items-center justify-center">
          <ShieldOff className="w-8 h-8 text-error" />
        </div>
        <p className="font-display text-5xl font-bold text-error tabular-nums">
          403
        </p>
        <h1 className="font-display text-2xl font-bold text-base-content mt-2">
          Access denied
        </h1>
        <p className="text-sm text-ink-muted mt-3 leading-relaxed">
          Your account does not have permission to view this page. Switch
          accounts or head back to the main site.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 club-btn-primary text-sm font-semibold rounded-full py-2.5 px-5"
          >
            <ArrowLeft className="w-4 h-4" />
            Go back home
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center text-sm font-medium rounded-full py-2.5 px-5 border border-base-300 bg-white text-base-content hover:border-primary/50 transition"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Forbidden;
