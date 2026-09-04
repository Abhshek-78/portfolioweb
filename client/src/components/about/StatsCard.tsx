import { useEffect, useState } from "react";
import { motion, animate } from "framer-motion";

function useCountLoop(target: number) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      while (!cancelled) {
        const controls = animate(0, target, {
          duration: 2.2,
          ease: "easeInOut",
          onUpdate: (latest) => setCount(Math.round(latest)),
        });

        await controls; // wait for count-up to finish

        if (cancelled) break;

        await new Promise((resolve) => setTimeout(resolve, 2000)); // hold at target for 2s

        if (cancelled) break;

        setCount(0); // reset instantly, loop restarts the count-up
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [target]);

  return count;
}

type StatsCardProps = {
  title: string;
  value: number;
  suffix?: string;
  onClick: () => void;
};

function StatsCard({ title, value, suffix, onClick }: StatsCardProps) {
  const count = useCountLoop(value);

  return (
    <motion.button
      layoutId={`stat-${title}`}
      type="button"
      onClick={onClick}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.97 }}
      className="group relative w-full overflow-hidden border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))] p-6 text-left shadow-[0_12px_45px_rgba(0,0,0,0.32)] backdrop-blur-sm transition-shadow hover:shadow-[0_0_30px_rgba(250,204,21,0.25)]"
    >
      <div className="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(250,204,21,0.24),_transparent_50%)]" />
      </div>

      <div className="relative">
        <p className="text-4xl font-black tabular-nums text-[#FACC15] md:text-5xl">
          {count}
          {suffix}
        </p>
        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.24em] text-zinc-400">
          {title}
        </p>
      </div>
    </motion.button>
  );
}

export default StatsCard;