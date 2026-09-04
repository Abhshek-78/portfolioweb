import { useEffect, useRef } from "react";
import { motion, useMotionValue, useAnimationFrame } from "framer-motion";

type SkillProps = {
  name: string;
  level: number;
  category: string;
  icon: React.ReactNode;
  containerRef: React.RefObject<HTMLDivElement | null>;
  onSelect: () => void;
  index: number;
  isSelected: boolean;
};

const SIZE = 84;

function SkillCard({
  name,
  level,
  icon,
  containerRef,
  onSelect,
  index,
  isSelected,
}: SkillProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const velocity = useRef({ vx: 0, vy: 0 });
  const ready = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const { width, height } = container.getBoundingClientRect();

    const cols = 4;
    const col = index % cols;
    const row = Math.floor(index / cols);
    const rows = 7;
    const startX = (width / cols) * col + Math.random() * 30;
    const startY = (height / rows) * (row % rows) + Math.random() * 20;

    x.set(Math.min(startX, width - SIZE));
    y.set(Math.min(startY, height - SIZE));

    const angle = Math.random() * Math.PI * 2;
    const speed = 0.5 + Math.random() * 0.5;
    velocity.current = { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed };
    ready.current = true;
  }, [containerRef, index, x, y]);

  useAnimationFrame(() => {
    const container = containerRef.current;
    if (!container || !ready.current || isSelected) return;
    const { width, height } = container.getBoundingClientRect();

    let nextX = x.get() + velocity.current.vx;
    let nextY = y.get() + velocity.current.vy;

    if (nextX <= 0 || nextX >= width - SIZE) {
      velocity.current.vx *= -1;
      nextX = Math.max(0, Math.min(nextX, width - SIZE));
    }
    if (nextY <= 0 || nextY >= height - SIZE) {
      velocity.current.vy *= -1;
      nextY = Math.max(0, Math.min(nextY, height - SIZE));
    }

    x.set(nextX);
    y.set(nextY);
  });

  return (
    <motion.button
      layoutId={`skill-${name}`}
      type="button"
      onClick={onSelect}
      style={{ x, y, width: SIZE, height: SIZE }}
      animate={{ opacity: isSelected ? 0 : 1 }}
      whileHover={{ scale: 1.2 }}
      whileTap={{ scale: 0.9 }}
      className="group absolute flex items-center justify-center rounded-2xl border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))] text-3xl text-[#FACC15] shadow-[0_12px_35px_rgba(0,0,0,0.45)] backdrop-blur-sm transition-shadow hover:shadow-[0_0_35px_rgba(250,204,21,0.5)]"
      aria-label={`${name} - ${level}%`}
    >
      <span className="pointer-events-none">{icon}</span>
      <span className="pointer-events-none absolute -bottom-6 whitespace-nowrap text-[10px] font-semibold uppercase tracking-wider text-zinc-400 opacity-0 transition group-hover:opacity-100">
        {name}
      </span>
    </motion.button>
  );
}

export default SkillCard;