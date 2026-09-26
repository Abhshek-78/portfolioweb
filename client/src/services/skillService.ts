import api from "./api";

import type {
  Skill,
  SkillFormData,
} from "../types/skill";

interface SkillsResponse {
  success: boolean;
  skills: Skill[];
}

interface SkillResponse {
  success: boolean;
  skill: Skill;
}

interface DeleteSkillResponse {
  success: boolean;
  message: string;
}

export const fetchSkills = async (): Promise<SkillsResponse> => {
  const response = await api.get<SkillsResponse>(
    "/skills"
  );

  return response.data;
};

export const createSkill = async (
  skillData: SkillFormData
): Promise<SkillResponse> => {
  const response = await api.post<SkillResponse>(
    "/skills",
    skillData
  );

  return response.data;
};

export const updateSkill = async (
  id: string,
  skillData: SkillFormData
): Promise<SkillResponse> => {
  const response = await api.put<SkillResponse>(
    `/skills/${id}`,
    skillData
  );

  return response.data;
};

export const deleteSkill = async (
  id: string
): Promise<DeleteSkillResponse> => {
  const response =
    await api.delete<DeleteSkillResponse>(
      `/skills/${id}`
    );

  return response.data;
};
