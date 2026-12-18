import { motion } from "framer-motion";
import { getProjectImage } from "../../constants/projectImages";

type ProjectProps = {
  title: string;
  description: string;
  image: string;
  tech: string[];
  github: string;
  live: string;
};


function ProjectCard({
  title,
  description,
  image,
  tech,
  github,
  live,
}: ProjectProps) {
  const resolvedImage = getProjectImage(image);

  return (
    
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className="group relative overflow-hidden border border-white/10 bg-[#0A0A0C] shadow-[0_12px_45px_rgba(0,0,0,0.32)] backdrop-blur-sm"
    >
      <div className="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(250,204,21,0.18),_transparent_50%)]" />
      </div>

      <div className="relative overflow-hidden">
        <motion.img
          src={resolvedImage}
          alt={title}
          whileHover={{ scale: 1.08 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="h-52 w-full object-cover"
        />
      </div>

      <div id="projects" className="relative p-6">
        <h3 className="text-2xl font-bold text-white">{title}</h3>

        <p className="mt-4 text-gray-400">{description}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {tech.map((item, i) => (
            <motion.span
              key={item}
              initial={{ opacity: 0, y: 6 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="border border-[#FACC15]/30 bg-[#FACC15]/10 px-3 py-1 text-sm text-[#FACC15]"
            >
              {item}
            </motion.span>
          ))}
        </div>

        <div id="projects"  className="mt-6 flex gap-4">
          <motion.a
            href={github}
            target="_blank"
            rel="noreferrer"
            whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(250,204,21,0.4)" }}
            whileTap={{ scale: 0.96 }}
            className="bg-[#FACC15] px-5 py-2 font-semibold text-black transition"
          >
            GitHub
          </motion.a>

          <motion.a
            href={live}
            target="_blank"
            rel="noreferrer"
            whileHover={{ scale: 1.05, backgroundColor: "rgba(250,204,21,0.1)" }}
            whileTap={{ scale: 0.96 }}
            className="border border-[#FACC15] px-5 py-2 font-semibold text-[#FACC15] transition"
          >
            Live Demo
          </motion.a>
        </div>
      </div>
    </motion.div>
  );
}

export default ProjectCard;