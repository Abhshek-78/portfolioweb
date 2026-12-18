import { motion } from "framer-motion";
import type { Education } from "../../types/education";

function EducationTimeline({ education }: { education: Education[] }) {
  if (education.length === 0) return null;

  return (
    <div id="education" className="mt-16 rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.02))] p-6 md:p-8">
      <div className="mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#FACC15]">
          Education
        </p>
        <h3 className="mt-2 text-2xl font-bold text-white md:text-3xl">
          Academic Timeline
        </h3>
      </div>

      <div className="relative ml-2 space-y-6 before:absolute before:left-[10px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-gradient-to-b before:from-[#FACC15] before:to-white/10">
        {education.map((item, index) => (
          <motion.div
            key={item._id}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: index * 0.08 }}
            className="relative pl-10"
          >
            <span className="absolute left-0 top-2 h-5 w-5 rounded-full border-4 border-[#0A0A0C] bg-[#FACC15] shadow-[0_0_22px_rgba(250,204,21,0.6)]" />
            <div className="rounded-2xl border border-white/10 bg-[#141416] p-4 shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FACC15]">
                    {item.startYear} – {item.endYear}
                  </p>
                  <h4 className="mt-2 text-lg font-semibold text-white">
                    {item.degree}{item.course ? ` · ${item.course}` : ""}
                  </h4>
                  {item.description && (
                    <p className="mt-2 whitespace-pre-line text-sm leading-6 text-zinc-400">
                      {item.description}
                    </p>
                  )}
                  {item.achievements.length > 0 && (
                    <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-zinc-400">
                      {item.achievements.map((achievement) => (
                        <li key={achievement}>{achievement}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <span className="text-sm text-zinc-300">{item.institutionName}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default EducationTimeline;
