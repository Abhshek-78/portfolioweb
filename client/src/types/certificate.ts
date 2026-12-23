export interface Certificate {
  _id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialUrl: string;
  imageUrl: string;
}

export interface CertificateFormData {
  title: string;
  issuer: string;
  issueDate: string;
  credentialUrl: string;
  image?: File;
}
