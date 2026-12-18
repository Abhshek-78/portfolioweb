import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import SkillCard from "../Skills/SkillCard";
import { iconMap } from "../Skills/iconMap";
import { fetchSkills } from "../../services/skillService";

interface Skill {
  _id: string;
  name: string;
  category: string;
  level: number;
  icon?: string;
}

function TiltCard({ selected, onClose }: { selected: Skill; onClose: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [14, -14]), {
    stiffness: 200,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-14, 14]), {
    stiffness: 200,
    damping: 20,
  });
  const glowX = useTransform(mouseX, [0, 1], ["0%", "100%"]);
  const glowY = useTransform(mouseY, [0, 1], ["0%", "100%"]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.div
      layoutId={`skill-${selected.name}`}
      onClick={(e) => e.stopPropagation()}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      ref={cardRef}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        transformPerspective: 900,
      }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-md"
    >
      <motion.div
        style={{
          background: `radial-gradient(circle at ${glowX} ${glowY}, rgba(250,204,21,0.28), transparent 55%)`,
        }}
        className="pointer-events-none absolute inset-0"
      />

      <div className="relative" style={{ transform: "translateZ(40px)" }}>
        <button
          onClick={onClose}
          className="absolute -right-2 -top-2 rounded-full border border-white/10 bg-white/5 px-2 py-1 text-xs text-zinc-400 hover:text-white"
          aria-label="Close"
        >
          ✕
        </button>

        <div className="flex justify-center text-6xl text-[#FACC15]">
          {iconMap[selected.icon || selected.name]}
        </div>

        <div className="mt-4 flex justify-center">
          <span className="inline-flex rounded-full border border-[#FACC15]/30 bg-[#FACC15]/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#FACC15]">
            {selected.category}
          </span>
        </div>

        <h3 className="mt-3 text-center text-2xl font-bold text-white">
          {selected.name}
        </h3>

        <div className="mt-5 flex items-center justify-between text-sm text-zinc-400">
          <span>Proficiency</span>
          <span className="font-bold text-[#FACC15]">{selected.level}%</span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-zinc-800">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${selected.level}%` }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }}
            className="h-full rounded-full bg-[linear-gradient(90deg,#facc15,#fde68a)]"
          />
        </div>
      </div>
    </motion.div>
  );
}

function Skills() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Skill | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSkills = async () => {
      try {
        const response = await fetchSkills();
        setSkills(
          response.skills.map((skill) => ({
            _id: skill._id,
            name: skill.name,
            category: skill.category,
            level: skill.proficiency,
            icon: skill.icon,
          })),
        );
      } catch (loadError) {
        console.error(loadError);
        setError("Failed to load skills.");
      } finally {
        setLoading(false);
      }
    };

    void loadSkills();
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const glowY = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);

  return (
    <section id="skills" className="relative overflow-hidden bg-black py-24 text-white">
      <motion.div
        style={{ y: glowY }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.12),_transparent_42%)]"
      />
      <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-[#FACC15]/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="mt-5 text-4xl font-black md:text-5xl">
            <span className="bg-gradient-to-r from-[#FACC15] via-[#fde68a] to-white bg-clip-text text-transparent">
              My Skills
            </span>
          </h2>
          <p className="mt-4 text-sm text-zinc-400 md:text-base">
            Crafting interfaces, APIs, and data-driven experiences with a clean engineering mindset.
          </p>
          <p className="mt-2 text-xs text-zinc-500">Tap a logo to see the details</p>
        </motion.div>

        <motion.div
          ref={containerRef}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.6 }}
          className="relative mt-14 h-[520px] w-full overflow-hidden rounded-3xl border border-white/5 bg-white/[0.02] sm:h-[600px] md:h-[680px]"
        >
          {loading && <p className="p-6 text-center text-zinc-400">Loading skills...</p>}
          {error && <p className="p-6 text-center text-red-400">{error}</p>}
          {!loading && !error && skills.map((skill, index) => (
            <SkillCard
              key={skill._id}
              index={index}
              name={skill.name}
              level={skill.level}
              category={skill.category}
              icon={iconMap[skill.icon || skill.name]}
              containerRef={containerRef}
              isSelected={selected?.name === skill.name}
              onSelect={() => setSelected(skill)}
            />
          ))}
        </motion.div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-6 backdrop-blur-sm"
            style={{ perspective: 1000 }}
          >
            <TiltCard selected={selected} onClose={() => setSelected(null)} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default Skills;