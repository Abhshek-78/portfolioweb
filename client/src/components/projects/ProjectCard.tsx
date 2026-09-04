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
  return (
    <div className="bg-slate-900 rounded-xl overflow-hidden shadow-lg hover:scale-105 transition duration-300">

      <img
        src={image}
        alt={title}
        className="w-full h-52 object-cover"
      />

      <div className="p-6">

        <h3 className="text-2xl font-bold">
          {title}
        </h3>

        <p className="text-gray-400 mt-4">
          {description}
        </p>

      
        <div className="flex flex-wrap gap-2 mt-5">

          {tech.map((item) => (

            <span
              key={item}
              className="bg-cyan-600 px-3 py-1 rounded-full text-sm"
            >
              {item}
            </span>

          ))}

        </div>

        <div className="flex gap-4 mt-6">

          <a
            href={github}
            target="_blank"
            className="bg-cyan-500 px-5 py-2 rounded"
          >
            GitHub
          </a>

          <a
            href={live}
            target="_blank"
            className="border border-cyan-500 px-5 py-2 rounded"
          >
            Live Demo
          </a>

        </div>

      </div>

    </div>
  );
}

export default ProjectCard;