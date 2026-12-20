import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import ProjectCard from "../../components/projects/ProjectCard";
import { fetchProjects } from "../../services/projectService";
import type { Project as ProjectData } from "../../types/project";

function Project() {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const loadProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await fetchProjects();

      setProjects(data.projects);
    } catch (error) {
      console.error(error);

      setError("Failed to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);
  return (
    <section id="projects" className="relative overflow-hidden bg-[#0A0A0C] py-24 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.11),_transparent_40%)]" />

      <div className="relative mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex rounded-full border border-[#FACC15]/40 bg-[#FACC15]/10 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.32em] text-[#FACC15]">
            Featured Work
          </span>
          <h2 className="mt-5 text-4xl font-black md:text-5xl">
            <span className="bg-gradient-to-r from-[#FACC15] via-[#fde68a] to-white bg-clip-text text-transparent">
              Recent Projects
            </span>
          </h2>
          <p className="mt-4 text-sm text-zinc-400 md:text-base">
            A curated set of products focused on user experience, real-world
            problem solving, and scalable product thinking.
          </p>
        </motion.div>

        {loading && (
          <p className="mt-14 text-center text-zinc-400">Loading projects...</p>
        )}
        {error && <p className="mt-14 text-center text-red-400">{error}</p>}

        {!loading && !error && (
          <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project, index) => (
            <motion.div
              key={project._id}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
            >
              <ProjectCard
                title={project.title}
                description={project.description}
                image={project.image ?? ""}
                tech={project.technologies}
                github={project.github ?? "#"}
                live={project.live ?? "#"}
              />
            </motion.div>
          ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Project;
