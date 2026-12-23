import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { statistics } from "../../constants/about";
import { skills } from "../../constants/skill";
import { iconMap } from "../Skills/iconMap";
import { ChevronLeft, ChevronRight } from "lucide-react";
import StatsCard from "./StatsCard";
import EducationTimeline from "../about/EducationTimeline";
import ExperienceTimeline from "./ExperienceTimeline";
import type { Education } from "../../types/education";
import type { Experience } from "../../types/experience";
import type { Certificate } from "../../types/certificate";

type Stat = (typeof statistics)[number];

const AUTOPLAY_INTERVAL = 3000; // ms between auto-advances
const RESUME_DELAY = 4000; // ms of inactivity before autoplay resumes after manual click

function TechnologyGrid() {
  return (
    <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-5">
      {skills.map((skill, i) => (
        <motion.div
          key={skill.name}
          initial={{ opacity: 0, scale: 0.6, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: i * 0.03, type: "spring", stiffness: 260, damping: 18 }}
          whileHover={{ scale: 1.15, y: -4 }}
          className="flex flex-col items-center justify-center gap-2 border border-white/10 bg-white/[0.03] p-3 text-2xl text-[#FACC15]"
        >
          {iconMap[skill.name]}
          <span className="text-center text-[9px] font-semibold uppercase tracking-wider text-zinc-400">
            {skill.name}
          </span>
        </motion.div>
      ))}
    </div>
  );
}

function CertificateGallery({ certificates }: { certificates: Certificate[] }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = moving right-to-left (next), -1 = reverse (prev)
  const autoplayRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resumeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const count = certificates.length;
  const activeIndex = index % count;

  const startAutoplay = () => {
    if (autoplayRef.current) clearInterval(autoplayRef.current);
    if (count <= 1) return;
    autoplayRef.current = setInterval(() => {
      setDirection(1);
      setIndex((prev) => (prev + 1) % count);
    }, AUTOPLAY_INTERVAL);
  };

  useEffect(() => {
    startAutoplay();
    return () => {
      if (autoplayRef.current) clearInterval(autoplayRef.current);
      if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  const handleManualNav = (dir: 1 | -1) => {
    // pause autoplay, apply manual change, resume autoplay after idle delay
    if (autoplayRef.current) clearInterval(autoplayRef.current);
    if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);

    setDirection(dir);
    setIndex((prev) => (prev + dir + count) % count);

    resumeTimeoutRef.current = setTimeout(() => {
      startAutoplay();
    }, RESUME_DELAY);
  };

  if (count === 0) {
    return (
      <p className="mt-5 text-xs text-zinc-500">
        No certificates have been added yet.
      </p>
    );
  }

  return (
    <div className="relative mt-5 flex items-center justify-center gap-4 border border-white/10 bg-black/40 px-4 py-10">
      <button
        type="button"
        onClick={() => handleManualNav(-1)}
        aria-label="Previous certificate"
        className="z-10 flex h-9 w-9 flex-shrink-0 items-center justify-center border border-white/10 bg-white/5 text-[#FACC15] transition hover:bg-[#FACC15]/10"
      >
        <ChevronLeft size={18} />
      </button>

      <div className="relative h-48 w-full max-w-md overflow-hidden">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={activeIndex}
            custom={direction}
            initial={{ x: direction > 0 ? 260 : -260, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction > 0 ? -260 : 260, opacity: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 26 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <motion.img
              src={certificates[activeIndex].imageUrl}
              alt={certificates[activeIndex].title}
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              className="h-44 w-auto border border-white/10 object-cover shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={() => handleManualNav(1)}
        aria-label="Next certificate"
        className="z-10 flex h-9 w-9 flex-shrink-0 items-center justify-center border border-white/10 bg-white/5 text-[#FACC15] transition hover:bg-[#FACC15]/10"
      >
        <ChevronRight size={18} />
      </button>

      <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
        {certificates.map((certificate, i) => (
          <span
            key={certificate._id}
            className={`h-1.5 w-1.5 rounded-full transition ${
              i === activeIndex ? "bg-[#FACC15]" : "bg-white/20"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function StatModal({
  stat,
  onClose,
  certificates,
}: {
  stat: Stat;
  onClose: () => void;
  certificates: Certificate[];
}) {
  return (
    <motion.div
      layoutId={`stat-${stat.title}`}
      onClick={(e) => e.stopPropagation()}
      transition={{ type: "spring", stiffness: 240, damping: 24 }}
      className="relative w-full max-w-xl overflow-hidden border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-md"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(250,204,21,0.24),_transparent_55%)]" />

      <div className="relative">
        <button
          onClick={onClose}
          className="absolute -right-2 -top-2 border border-white/10 bg-white/5 px-2 py-1 text-xs text-zinc-400 hover:text-white"
          aria-label="Close"
        >
          ✕
        </button>

        <p className="text-5xl font-black text-[#FACC15]">
          {stat.value}
          {stat.suffix}
        </p>
        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.24em] text-zinc-400">
          {stat.title}
        </p>

        {stat.title === "Technologies" && <TechnologyGrid />}
        {stat.title === "Certificates" && <CertificateGallery certificates={certificates} />}
      </div>
    </motion.div>
  );
}

function About({
  introduction,
  education,
  experiences,
  certificates,
}: {
  introduction: string;
  education: Education[];
  experiences: Experience[];
  certificates: Certificate[];
}) {
  const [selectedStat, setSelectedStat] = useState<Stat | null>(null);

  return (
    <section    id="about"
      className="relative overflow-hidden bg-[#0A0A0C] py-24 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(250,204,21,0.09),_transparent_42%)]" />

      <div className="relative mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <h2 className="mt-5 text-4xl font-black md:text-5xl">
            <span className="bg-gradient-to-r from-[#FACC15] via-white to-white bg-clip-text text-transparent">
              About Me
            </span>
          </h2>
          <p className="mt-5 text-sm leading-8 text-zinc-400 md:text-base">
            {introduction}
          </p>
        </motion.div>

        <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {statistics.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: index * 0.05 }}
            >
              <StatsCard
                title={item.title}
                value={item.value}
                suffix={item.suffix}
                onClick={() => setSelectedStat(item)}
              />
            </motion.div>
          ))}
        </div>

        <EducationTimeline education={education} />
        <ExperienceTimeline experiences={experiences} />
      </div>

      <AnimatePresence>
        {selectedStat && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedStat(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-6 backdrop-blur-sm"
          >
            <StatModal
              stat={selectedStat}
              onClose={() => setSelectedStat(null)}
              certificates={certificates}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default About;