import { motion } from "framer-motion";
import { BriefcaseBusiness } from "lucide-react";
import type { Experience } from "../../types/experience";

function ExperienceTimeline({ experiences }: { experiences: Experience[] }) {
  if (experiences.length === 0) return null;

  return (
    <div className="mt-10 rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.02))] p-6 md:p-8">
      <div className="mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#FACC15]">
          Experience
        </p>
        <h3 className="mt-2 text-2xl font-bold text-white md:text-3xl">
          Professional Journey
        </h3>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {experiences.map((item, index) => (
          <motion.article
            key={item._id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: index * 0.06 }}
            className="border border-white/10 bg-[#141416] p-5"
          >
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FACC15]">
              <BriefcaseBusiness size={15} />
              {item.employmentType} · {item.startYear} – {item.endYear}
            </p>
            <h4 className="mt-3 text-lg font-semibold text-white">{item.jobTitle}</h4>
            <p className="mt-1 text-sm text-zinc-300">{item.companyName}</p>

            {item.responsibilities.length > 0 && (
              <ul className="mt-4 list-inside list-disc space-y-2 text-sm leading-6 text-zinc-400">
                {item.responsibilities.map((responsibility) => (
                  <li key={responsibility}>{responsibility}</li>
                ))}
              </ul>
            )}

            {item.technologies.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {item.technologies.map((technology) => (
                  <span
                    key={technology}
                    className="border border-[#FACC15]/20 bg-[#FACC15]/5 px-2 py-1 text-xs text-zinc-300"
                  >
                    {technology}
                  </span>
                ))}
              </div>
            )}
          </motion.article>
        ))}
      </div>
    </div>
  );
}

export default ExperienceTimeline;
