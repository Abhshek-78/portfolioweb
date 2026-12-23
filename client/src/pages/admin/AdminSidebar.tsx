import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FolderKanban,
  Wrench,
  PenSquare,
  BarChart3,
  LogOut,
  GraduationCap,
  BriefcaseBusiness,
  FileText,
  Award,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban },
  { to: "/admin/skills", label: "Skills", icon: Wrench },
  { to: "/admin/education", label: "Education", icon: GraduationCap },
  { to: "/admin/experience", label: "Experience", icon: BriefcaseBusiness },
  { to: "/admin/resume", label: "Resume", icon: FileText },
  { to: "/admin/certificates", label: "Certificates", icon: Award },
  { to: "/admin/blog", label: "Blog", icon: PenSquare },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
];

const AdminSidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      setLogoutError("");
      await logout();
      navigate("/admin/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      setLogoutError("Logout failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <aside className="z-40 flex flex-col border-b border-white/10 bg-black/90 backdrop-blur-md md:fixed md:inset-y-0 md:left-0 md:w-64 md:border-b-0 md:border-r">
      <motion.h2
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        className="px-6 py-5 text-lg font-black"
      >
        <span className="bg-gradient-to-r from-[#FACC15] via-[#fde68a] to-white bg-clip-text text-transparent">
          Portfolio Admin
        </span>
      </motion.h2>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible">
        {links.map(({ to, label, icon: Icon, end }, i) => (
          <motion.div
            key={to}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 * i }}
          >
            <NavLink to={to} end={end} className="block">
              {({ isActive }) => (
                <motion.span
                  whileHover={{ x: 4 }}
                  className={`relative flex items-center gap-3 whitespace-nowrap px-4 py-3 text-sm font-semibold transition-colors ${
                    isActive ? "text-[#FACC15]" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-nav-active"
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                      className="absolute inset-0 border border-[#FACC15]/30 bg-[#FACC15]/10"
                    />
                  )}
                  <Icon size={18} className="relative" />
                  <span className="relative">{label}</span>
                </motion.span>
              )}
            </NavLink>
          </motion.div>
        ))}
      </nav>

      <div className="hidden p-3 md:block">
        {logoutError && (
          <p role="alert" className="mb-2 text-sm text-red-400">
            {logoutError}
          </p>
        )}
        <motion.button
          onClick={() => void handleLogout()}
          disabled={loggingOut}
          whileHover={{ scale: 1.03, backgroundColor: "rgba(239,68,68,0.1)" }}
          whileTap={{ scale: 0.97 }}
          className="flex w-full items-center gap-3 border border-red-500/30 px-4 py-3 text-sm font-semibold text-red-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut size={18} /> {loggingOut ? "Logging out..." : "Logout"}
        </motion.button>
      </div>
    </aside>
  );
};

export default AdminSidebar;