import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Download } from "lucide-react";
import { SiGithub, SiHackerrank, SiLeetcode } from "react-icons/si";
import { contact } from "../../constants/contact";
import { getResumeDownloadUrl } from "../../services/resumeService";

const socialLinks = [
  { name: "GitHub", url: contact.github, icon: <SiGithub /> },

  { name: "HackerRank", url: contact.hackerrank, icon: <SiHackerrank /> },
  { name: "LeetCode", url: contact.leetcode, icon: <SiLeetcode /> },
];

const contactDetails = [
  { icon: <Mail size={18} />, label: contact.email, href: `mailto:${contact.email}` },
  { icon: <Phone size={18} />, label: contact.phone, href: `tel:${contact.phone.replace(/\s+/g, "")}` },
  { icon: <MapPin size={18} />, label: contact.address, href: undefined },
];

function Footer() {
  return (
    <footer id="contact" className="relative overflow-hidden border-t border-white/10 bg-black py-16 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom,_rgba(250,204,21,0.1),_transparent_45%)]" />

      <div className="relative mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <motion.h2
            className="bg-gradient-to-r from-[#FACC15] via-white to-[#FACC15] bg-clip-text text-3xl font-black text-transparent md:text-4xl"
            style={{ backgroundSize: "200% auto" }}
            animate={{ backgroundPosition: ["0% center", "200% center"] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          >
            Let's Build Something Amazing
          </motion.h2>
          <p className="mt-3 text-sm text-zinc-400 md:text-base">
            Open to collaborations, internships, and interesting problems.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {/* Contact info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.05 }}
          >
            <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FACC15]">
              Contact
            </h3>
            <ul className="mt-4 space-y-3">
              {contactDetails.map((item) => (
                <li key={item.label} className="flex items-start gap-3 text-sm text-zinc-300">
                  <span className="mt-0.5 text-[#FACC15]">{item.icon}</span>
                  {item.href ? (
                    <a href={item.href} className="transition hover:text-[#FACC15]">
                      {item.label}
                    </a>
                  ) : (
                    <span>{item.label}</span>
                  )}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Social links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FACC15]">
              Find Me On
            </h3>
            <div className="mt-4 flex flex-wrap gap-3">
              {socialLinks.map((link) => (
                <motion.a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={{ y: -4, scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  className="flex items-center gap-2 border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-zinc-300 transition hover:border-[#FACC15]/40 hover:text-[#FACC15] hover:shadow-[0_0_20px_rgba(250,204,21,0.25)]"
                >
                  <span className="text-lg">{link.icon}</span>
                  {link.name}
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Resume download */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="flex flex-col items-start md:items-end"
          >
            <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FACC15]">
              Resume
            </h3>
            <p className="mt-4 max-w-xs text-sm text-zinc-400 md:text-right">
              Get a full copy of my experience, projects, and skills.
            </p>
            <motion.a
              href={getResumeDownloadUrl()}
              whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(250,204,21,0.4)" }}
              whileTap={{ scale: 0.96 }}
              className="mt-5 flex items-center gap-2 bg-[#FACC15] px-6 py-3 font-semibold text-black transition"
            >
              <Download size={18} />
              Download Resume
            </motion.a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-14 border-t border-white/10 pt-6 text-center text-xs text-zinc-500"
        >
          © 2026 Abhishek. All Rights Reserved.
        </motion.div>
      </div>
    </footer>
  );
}

export default Footer;