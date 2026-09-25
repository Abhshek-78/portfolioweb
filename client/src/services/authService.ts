import api from "./api";

export interface Admin {
  id: string;
  email: string;
}

interface LoginResponse {
  success: boolean;
  message: string;
  admin: Admin;
}

interface MeResponse {
  success: boolean;
  admin: Admin;
}

export const loginAdmin = async (
  email: string,
  password: string
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>(
    "/auth/login",
    {
      email,
      password
    }
  );

  return response.data;
};

export const getCurrentAdmin = async (): Promise<MeResponse> => {
  const response = await api.get<MeResponse>("/auth/me");

  return response.data;
};
export const logoutAdmin = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};