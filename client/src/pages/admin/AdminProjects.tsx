import { useEffect, useState } from "react";
import type { Project, ProjectFormData } from "../../types/project";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../../services/projectService";

const emptyForm: ProjectFormData = {
  title: "",
  description: "",
  technologies: "",
  github: "",
  live: "",
};

const AdminProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ProjectFormData>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleEdit = (project: Project) => {
    setEditingId(project._id);
    setFormData({
      title: project.title,
      description: project.description,
      technologies: project.technologies.join(", "),
      github: project.github ?? "",
      live: project.live ?? "",
    });
  };

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getProjects();

      setProjects(Array.isArray(data.projects) ? data.projects : []);
    } catch {
      setError("Failed to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchProjects();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const projectData = {
        ...formData,
        technologies: formData.technologies
          .split(",")
          .map((tech) => tech.trim()),
      };

      if (editingId) {
        await updateProject(editingId, projectData);
      } else {
        await createProject(projectData);
      }

      setFormData(emptyForm);
      setEditingId(null);
      await fetchProjects();
    } catch {
      setError("Failed to save project.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setError(null);
      await deleteProject(id);
      await fetchProjects();
    } catch {
      setError("Failed to delete project.");
    }
  };

  return (
    <div>
      <h1>Admin Projects</h1>

      <form onSubmit={handleSubmit}>
        <input
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Title"
          required
        />
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Description"
          required
        />
        <input
          name="technologies"
          value={formData.technologies}
          onChange={handleChange}
          placeholder="React, Node.js"
          required
        />
        <input
          name="github"
          value={formData.github}
          onChange={handleChange}
          placeholder="GitHub URL"
        />
        <input
          name="live"
          value={formData.live}
          onChange={handleChange}
          placeholder="Live URL"
        />
        <button type="submit" disabled={isSubmitting}>
          {editingId ? "Update project" : "Add project"}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setFormData(emptyForm);
            }}
          >
            Cancel
          </button>
        )}
      </form>

      {error && <p role="alert">{error}</p>}

      {loading && <p>Loading projects...</p>}

      {projects.map((project) => (
        <div key={project._id}>
          <h2>{project.title}</h2>
          <p>{project.description}</p>

          <p>{project.technologies.join(", ")}</p>
          <button type="button" onClick={() => handleEdit(project)}>
            Edit
          </button>
          <button onClick={() => handleDelete(project._id)}>Delete</button>
        </div>
      ))}
    </div>
  );
};

export default AdminProjects;


