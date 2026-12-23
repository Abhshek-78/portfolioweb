import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FolderKanban, Wrench, ArrowUpRight, UserRound, GraduationCap, BriefcaseBusiness, FileText, Award } from "lucide-react";
import { panelClass } from "../../components/admin/adminStyles";

const cards = [
  { to: "/admin/projects", title: "Projects", text: "Add, edit and remove portfolio projects.", icon: FolderKanban },
  { to: "/admin/skills", title: "Skills", text: "Manage skills, categories and proficiency.", icon: Wrench },
  { to: "/admin/profile", title: "Portfolio Profile", text: "Edit your introduction, title, location and hero video.", icon: UserRound },
  { to: "/admin/education", title: "Education", text: "Add, edit and remove education history.", icon: GraduationCap },
  { to: "/admin/experience", title: "Experience", text: "Manage internships, jobs, responsibilities and technologies.", icon: BriefcaseBusiness },
  { to: "/admin/resume", title: "Resume", text: "Upload, replace and remove your public resume PDF.", icon: FileText },
  { to: "/admin/certificates", title: "Certificates", text: "Upload, edit and remove certificates and images.", icon: Award },
];

const AdminDashboard = () => (
  <section className="relative min-h-screen overflow-hidden py-16">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.1),_transparent_45%)]" />

    <div className="relative mx-auto max-w-5xl px-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h1 className="text-4xl font-black md:text-5xl">
          <span className="bg-gradient-to-r from-[#FACC15] via-[#fde68a] to-white bg-clip-text text-transparent">
            Admin Dashboard
          </span>
        </h1>
        <p className="mt-3 text-sm text-zinc-400">Welcome to your portfolio control panel.</p>
      </motion.div>

      <div className="mt-12 grid gap-4 md:grid-cols-2">
        {cards.map(({ to, title, text, icon: Icon }, i) => (
          <motion.div
            key={to}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 * i }}
            whileHover={{ y: -6 }}
          >
            <Link
              to={to}
              className={`${panelClass} group block p-6 transition-shadow hover:shadow-[0_0_30px_rgba(250,204,21,0.22)]`}
            >
              <div className="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(250,204,21,0.2),_transparent_55%)]" />
              </div>
              <div className="relative flex items-start justify-between">
                <div>
                  <Icon size={28} className="text-[#FACC15]" />
                  <h3 className="mt-4 text-xl font-bold">{title}</h3>
                  <p className="mt-2 text-sm text-zinc-400">{text}</p>
                </div>
                <ArrowUpRight
                  size={20}
                  className="text-zinc-500 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#FACC15]"
                />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default AdminDashboard;