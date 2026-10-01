import { useEffect, useState } from "react";

import {
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../../services/projectService";

interface Project {
  _id: string;
  title: string;
  description: string;
  technologies: string[];
  image?: string;
  github?: string;
  live?: string;
}

interface ProjectFormData {
  title: string;
  description: string;
  technologies: string;
  image: string;
  github: string;
  live: string;
}

const initialFormData: ProjectFormData = {
  title: "",
  description: "",
  technologies: "",
  image: "",
  github: "",
  live: "",
};

const AdminProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);

  const [formData, setFormData] =
    useState<ProjectFormData>(initialFormData);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [loadingProjects, setLoadingProjects] =
    useState(true);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const loadProjects = async () => {
    try {
      setLoadingProjects(true);
      setError("");

      const data = await fetchProjects();

      setProjects(data.projects);
    } catch (error) {
      console.error(error);

      setError("Failed to load projects.");
    } finally {
      setLoadingProjects(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError("Project title is required.");
      return false;
    }

    if (!formData.description.trim()) {
      setError("Project description is required.");
      return false;
    }

    if (!formData.technologies.trim()) {
      setError("At least one technology is required.");
      return false;
    }

    return true;
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingId(null);
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const projectData = {
        title: formData.title.trim(),
        description: formData.description.trim(),

        technologies: formData.technologies
          .split(",")
          .map((technology) => technology.trim())
          .filter(Boolean),

        image: formData.image.trim() || undefined,
        github: formData.github.trim() || undefined,
        live: formData.live.trim() || undefined,
      };

      if (editingId) {
        await updateProject(
          editingId,
          projectData
        );

        setSuccess("Project updated successfully.");
      } else {
        await createProject(projectData);

        setSuccess("Project created successfully.");
      }

      resetForm();

      await loadProjects();
    } catch (error) {
      console.error(error);

      setError(
        editingId
          ? "Failed to update project."
          : "Failed to create project."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (project: Project) => {
    setEditingId(project._id);

    setFormData({
      title: project.title,
      description: project.description,
      technologies: project.technologies.join(", "),
      image: project.image || "",
      github: project.github || "",
      live: project.live || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setLoading(true);

      await deleteProject(id);

      setSuccess("Project deleted successfully.");

      await loadProjects();
    } catch (error) {
      console.error(error);

      setError("Failed to delete project.");
    } finally {
      setLoading(false);
    }
  };

  if (loadingProjects) {
    return (
      <div className="p-8 text-white">
        Loading projects...
      </div>
    );
  }

  return (
    <div className="p-8 text-white">

      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          Manage Projects
        </h1>

        <p className="mt-2 text-slate-400">
          Add, edit and remove projects from your portfolio.
        </p>
      </div>

      {/* Messages */}

      {error && (
        <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-green-400">
          {success}
        </div>
      )}

      {/* Project Form */}

      <div className="mb-10 rounded-xl border border-slate-700 bg-slate-900 p-6">

        <h2 className="mb-6 text-xl font-semibold">
          {editingId
            ? "Edit Project"
            : "Add New Project"}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* Title */}

          <div>
            <label className="mb-2 block text-sm">
              Project Title
            </label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter project title"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Description */}

          <div>
            <label className="mb-2 block text-sm">
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter project description"
              rows={5}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Technologies */}

          <div>
            <label className="mb-2 block text-sm">
              Technologies
            </label>

            <input
              type="text"
              name="technologies"
              value={formData.technologies}
              onChange={handleChange}
              placeholder="React, Node.js, MongoDB"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-blue-500"
            />

            <p className="mt-2 text-xs text-slate-500">
              Separate technologies using commas.
            </p>
          </div>

          {/* Image */}

          <div>
            <label className="mb-2 block text-sm">
              Image URL
            </label>

            <input
              type="url"
              name="image"
              value={formData.image}
              onChange={handleChange}
              placeholder="https://example.com/project.png"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* GitHub */}

          <div>
            <label className="mb-2 block text-sm">
              GitHub URL
            </label>

            <input
              type="url"
              name="github"
              value={formData.github}
              onChange={handleChange}
              placeholder="https://github.com/username/project"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Live Demo */}

          <div>
            <label className="mb-2 block text-sm">
              Live Demo URL
            </label>

            <input
              type="url"
              name="live"
              value={formData.live}
              onChange={handleChange}
              placeholder="https://example.com"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Buttons */}

          <div className="flex gap-3">

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-5 py-3 font-medium hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Saving..."
                : editingId
                ? "Update Project"
                : "Add Project"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg bg-slate-700 px-5 py-3 font-medium hover:bg-slate-600"
              >
                Cancel Edit
              </button>
            )}

          </div>

        </form>
      </div>

      {/* Projects */}

      <div>

        <h2 className="mb-6 text-xl font-semibold">
          Your Projects
        </h2>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-8 text-center text-slate-400">
            No projects found.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">

            {projects.map((project) => (

              <div
                key={project._id}
                className="rounded-xl border border-slate-700 bg-slate-900 p-6"
              >

                <h3 className="text-xl font-semibold">
                  {project.title}
                </h3>

                <p className="mt-3 text-slate-400">
                  {project.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">

                  {project.technologies.map(
                    (technology) => (
                      <span
                        key={technology}
                        className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-300"
                      >
                        {technology}
                      </span>
                    )
                  )}

                </div>

                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block text-blue-400 hover:underline"
                  >
                    GitHub
                  </a>
                )}

                <div className="mt-6 flex gap-3">

                  <button
                    onClick={() =>
                      handleEdit(project)
                    }
                    className="rounded-lg bg-yellow-600 px-4 py-2 hover:bg-yellow-700"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      handleDelete(project._id)
                    }
                    disabled={loading}
                    className="rounded-lg bg-red-600 px-4 py-2 hover:bg-red-700 disabled:opacity-50"
                  >
                    Delete
                  </button>

                </div>

              </div>

            ))}

          </div>
        )}

      </div>

    </div>
  );
};

export default AdminProjects;