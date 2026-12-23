import api from "./api";
import type { Certificate, CertificateFormData } from "../types/certificate";

interface CertificateListResponse {
  success: boolean;
  certificates: Omit<Certificate, "imageUrl">[];
}

interface CertificateResponse {
  success: boolean;
  certificate: Omit<Certificate, "imageUrl">;
}

interface DeleteResponse {
  success: boolean;
  message: string;
}

const withImageUrl = (
  certificate: Omit<Certificate, "imageUrl">,
): Certificate => ({
  ...certificate,
  imageUrl: `${api.defaults.baseURL?.replace(/\/$/, "")}/certificates/${certificate._id}/image`,
});

const toFormData = (data: CertificateFormData): FormData => {
  const formData = new FormData();
  formData.append("title", data.title);
  formData.append("issuer", data.issuer);
  formData.append("issueDate", data.issueDate);
  formData.append("credentialUrl", data.credentialUrl);
  if (data.image) {
    formData.append("image", data.image);
  }
  return formData;
};

export const fetchCertificates = async (): Promise<Certificate[]> => {
  const response = await api.get<CertificateListResponse>("/certificates");
  return response.data.certificates.map(withImageUrl);
};

export const createCertificate = async (
  data: CertificateFormData,
): Promise<Certificate> => {
  const response = await api.post<CertificateResponse>(
    "/certificates",
    toFormData(data),
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return withImageUrl(response.data.certificate);
};

export const updateCertificate = async (
  id: string,
  data: CertificateFormData,
): Promise<Certificate> => {
  const response = await api.put<CertificateResponse>(
    `/certificates/${id}`,
    toFormData(data),
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return withImageUrl(response.data.certificate);
};

export const deleteCertificate = async (id: string): Promise<DeleteResponse> => {
  const response = await api.delete<DeleteResponse>(`/certificates/${id}`);
  return response.data;
};
