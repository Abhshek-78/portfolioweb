import api from "./api";
import type { Project } from "../types/project";

interface ProjectsResponse {
  success: boolean;
  projects: Project[];
}

interface ProjectResponse {
  success: boolean;
  project: Project;
}

interface DeleteResponse {
  success: boolean;
  message: string;
}

export const fetchProjects = async (): Promise<ProjectsResponse> => {
  const response = await api.get<ProjectsResponse>("/projects");

  return response.data;
};

export const createProject = async (
  projectData: Omit<Project, "_id">,
): Promise<ProjectResponse> => {
  const response = await api.post<ProjectResponse>("/projects", projectData);

  return response.data;
};

export const updateProject = async (
  id: string,
  projectData: Partial<Omit<Project, "_id">>,
): Promise<ProjectResponse> => {
  const response = await api.put<ProjectResponse>(
    `/projects/${id}`,
    projectData,
  );

  return response.data;
};

export const deleteProject = async (id: string): Promise<DeleteResponse> => {
  const response = await api.delete<DeleteResponse>(`/projects/${id}`);

  return response.data;
};
