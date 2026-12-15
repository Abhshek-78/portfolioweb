import api from "./api";
import type { Education, EducationFormData } from "../types/education";
import type { Experience, ExperienceFormData } from "../types/experience";

interface EducationListResponse {
  success: boolean;
  education: Education[];
}

interface EducationResponse {
  success: boolean;
  education: Education;
}

interface ExperienceListResponse {
  success: boolean;
  experiences: Experience[];
}

interface ExperienceResponse {
  success: boolean;
  experience: Experience;
}

export const fetchEducation = async (): Promise<Education[]> => {
  const response = await api.get<EducationListResponse>("/education");
  return response.data.education;
};

export const createEducation = async (data: EducationFormData): Promise<Education> => {
  const response = await api.post<EducationResponse>("/education", data);
  return response.data.education;
};

export const updateEducation = async (
  id: string,
  data: EducationFormData,
): Promise<Education> => {
  const response = await api.put<EducationResponse>(`/education/${id}`, data);
  return response.data.education;
};

export const deleteEducation = async (id: string): Promise<void> => {
  await api.delete(`/education/${id}`);
};

export const fetchExperiences = async (): Promise<Experience[]> => {
  const response = await api.get<ExperienceListResponse>("/experience");
  return response.data.experiences;
};

export const createExperience = async (data: ExperienceFormData): Promise<Experience> => {
  const response = await api.post<ExperienceResponse>("/experience", data);
  return response.data.experience;
};

export const updateExperience = async (
  id: string,
  data: ExperienceFormData,
): Promise<Experience> => {
  const response = await api.put<ExperienceResponse>(`/experience/${id}`, data);
  return response.data.experience;
};

export const deleteExperience = async (id: string): Promise<void> => {
  await api.delete(`/experience/${id}`);
};
