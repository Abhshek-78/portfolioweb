import api from "./api";
import type { PortfolioProfile } from "../types/portfolioProfile";

interface PortfolioProfileResponse {
  success: boolean;
  profile: PortfolioProfile;
}

export const fetchPortfolioProfile = async (): Promise<PortfolioProfile> => {
  const response = await api.get<PortfolioProfileResponse>("/profile");
  return response.data.profile;
};

export const updatePortfolioProfile = async (
  profile: PortfolioProfile
): Promise<PortfolioProfile> => {
  const response = await api.put<PortfolioProfileResponse>("/profile", profile);
  return response.data.profile;
};
