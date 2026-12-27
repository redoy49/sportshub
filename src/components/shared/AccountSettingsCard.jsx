import { useState, useEffect } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { useQueryClient } from "@tanstack/react-query";
import { Settings, KeyRound, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";
import { auth } from "../../firebase/firebase.config";
import useAuth from "../../hooks/useAuth";
import useAxiosSecure from "../../hooks/useAxiosSecure";

const cleanName = (val) => {
  const trimmed = String(val || "").trim();
  return trimmed && trimmed.toLowerCase() !== "unknown" ? trimmed : "";
};

const AccountSettingsCard = ({ initialName = "" }) => {
  const { user, updateUserDetails } = useAuth();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const resolvedName = cleanName(initialName) || cleanName(user?.displayName);
  const [name, setName] = useState(resolvedName);
  const [saving, setSaving] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const next = cleanName(initialName) || cleanName(user?.displayName);
    if (next) setName((prev) => (cleanName(prev) ? prev : next));
  }, [initialName, user?.displayName]);

  const handleSaveName = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return toast.error("Display name cannot be empty");

    try {
      setSaving(true);
      await updateUserDetails(trimmed, user?.photoURL || null);
      await axiosSecure.patch("/users/me", {
        name: trimmed,
        image: user?.photoURL || "",
      });
      if (user?.email) {
        queryClient.invalidateQueries({ queryKey: ["user", user.email] });
        queryClient.invalidateQueries({ queryKey: ["member", user.email] });
      }
      toast.success("Display name updated");
    } catch {
      toast.error("Could not update display name");
    } finally {
      setSaving(false);
    }
  };

  const hasPasswordProvider = !!user?.providerData?.some(
    (p) => p.providerId === "password"
  );

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    try {
      setSendingReset(true);
      await sendPasswordResetEmail(auth, user.email, {
        url: `${window.location.origin}/login`,
      });
      toast.success("Password reset link sent to your email");
    } catch {
      toast.error("Could not send password reset email");
    } finally {
      setSendingReset(false);
    }
  };

  const handleCopyEmail = async () => {
    if (!user?.email) return;
    try {
      await navigator.clipboard.writeText(user.email);
      setCopied(true);
      toast.success("Email copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy email");
    }
  };

  return (
    <div className="club-card p-6 space-y-5">
      <div className="flex items-center gap-2">
        <Settings className="w-4 h-4 text-primary" />
        <h2 className="font-display text-lg font-semibold text-base-content">
          Account settings
        </h2>
      </div>

      {/* Update display name */}
      <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row gap-2.5">
        <label className="flex-1 min-w-0">
          <span className="sr-only">Display name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your display name"
            className="w-full h-10 px-4 rounded-full border border-base-300 bg-white text-sm text-base-content shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </label>
        <button
          type="submit"
          disabled={saving}
          className="h-10 px-5 rounded-full club-btn-primary text-xs font-semibold cursor-pointer shrink-0 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save name"}
        </button>
      </form>

      {/* Security & quick copy actions */}
      <div className="pt-4 border-t border-base-200 flex flex-wrap items-center gap-2.5">
        {hasPasswordProvider ? (
          <button
            type="button"
            onClick={handlePasswordReset}
            disabled={sendingReset}
            className="h-9 inline-flex items-center gap-1.5 px-4 rounded-full border border-base-300 bg-white text-xs font-semibold text-base-content hover:border-primary/50 hover:text-primary transition cursor-pointer disabled:opacity-50"
          >
            <KeyRound className="w-3.5 h-3.5" />
            {sendingReset ? "Sending..." : "Reset password"}
          </button>
        ) : (
          <span className="h-9 inline-flex items-center gap-1.5 px-4 rounded-full bg-base-200/70 text-xs font-medium text-ink-muted">
            <KeyRound className="w-3.5 h-3.5" />
            Managed by Google
          </span>
        )}

        <button
          type="button"
          onClick={handleCopyEmail}
          className="h-9 inline-flex items-center gap-1.5 px-4 rounded-full border border-base-300 bg-white text-xs font-semibold text-base-content hover:border-primary/50 hover:text-primary transition cursor-pointer"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-success" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          {copied ? "Email copied" : "Copy email"}
        </button>
      </div>
    </div>
  );
};

export default AccountSettingsCard;
