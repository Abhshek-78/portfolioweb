type ExperienceProps = {
  role: string;
  company: string;
  period: string;
  location: string;
  description: string;
  technologies: string[];
};

function ExperienceCard({
  role,
  company,
  period,
  location,
  description,
  technologies,
}: ExperienceProps) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-lg">

      <p className="text-cyan-400 font-semibold">
        {period}
      </p>

      <h3 className="mt-3 text-2xl font-bold">
        {role}
      </h3>

      <p className="mt-2 text-gray-300">
        {company}
      </p>

      <p className="mt-2 text-sm text-gray-500">
        📍 {location}
      </p>

      <p className="mt-4 leading-7 text-gray-400">
        {description}
      </p>

      {/* Technologies */}

      <div className="mt-5 flex flex-wrap gap-2">

        {technologies.map((technology) => (

          <span
            key={technology}
            className="rounded-full bg-cyan-500/20 px-3 py-1 text-sm text-cyan-300"
          >
            {technology}
          </span>

        ))}

      </div>

    </div>
  );
}

export default ExperienceCard;