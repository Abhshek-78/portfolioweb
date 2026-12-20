import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { loginAdmin } from "../../services/authService";
import {
  inputClass,
  labelClass,
  panelClass,
} from "../../components/admin/adminStyles";

const AdminLogin = () => {
  const navigate = useNavigate();
  const {
    checkAuth,
    isAuthenticated,
    loading: authLoading,
  } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");
      await loginAdmin(email, password);
      const authenticated = await checkAuth();
      if (!authenticated) {
        setError("Login succeeded, but the admin session could not be verified.");
        return;
      }
      navigate("/admin", { replace: true });
    } catch {
      setError("Login failed. Check your email and password.");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <main
        role="status"
        aria-live="polite"
        className="flex min-h-screen items-center justify-center bg-black text-sm text-zinc-400"
      >
        Verifying admin session...
      </main>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-6 py-12 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.12),_transparent_45%)]" />

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className={`${panelClass} relative w-full max-w-md p-7 sm:p-9`}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(250,204,21,0.14),_transparent_55%)]" />

        <div className="relative">
          <div className="flex h-14 w-14 items-center justify-center border border-[#FACC15]/30 bg-[#FACC15]/10 text-[#FACC15]">
            <ShieldCheck size={27} />
          </div>

          <h1 className="mt-5 text-3xl font-black">
            <span className="bg-gradient-to-r from-[#FACC15] via-[#fde68a] to-white bg-clip-text text-transparent">
              Admin Login
            </span>
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Sign in to manage your portfolio.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="admin-email" className={labelClass}>
                Admin Email
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
                />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className={labelClass}>
                Password
              </label>
              <div className="relative">
                <LockKeyhole
                  size={16}
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
                />
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 bg-[#FACC15] px-6 py-3 font-semibold text-black transition hover:bg-[#fde68a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <Loader2 size={18} className="animate-spin" />}
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        </div>
      </motion.section>
    </main>
  );
};

export default AdminLogin;
