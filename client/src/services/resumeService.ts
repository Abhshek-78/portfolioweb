import api from "./api";

export interface Resume {
  filename: string;
  bytes: number;
  uploadedAt: string;
}

interface ResumeResponse {
  success: boolean;
  resume: Resume | null;
}

interface DeleteResumeResponse {
  success: boolean;
  message: string;
}

export const getResumeDownloadUrl = () =>
  `${api.defaults.baseURL?.replace(/\/+$/, "") || "/api"}/resume/download`;

export const fetchResume = async (): Promise<Resume | null> => {
  const response = await api.get<ResumeResponse>("/resume");
  return response.data.resume;
};

export const uploadResume = async (file: File): Promise<Resume> => {
  const formData = new FormData();
  formData.append("resume", file);

  const response = await api.post<ResumeResponse>("/resume", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  if (!response.data.resume) {
    throw new Error("Resume upload completed without resume details.");
  }

  return response.data.resume;
};

export const deleteResume = async (): Promise<DeleteResumeResponse> => {
  const response = await api.delete<DeleteResumeResponse>("/resume");
  return response.data;
};
