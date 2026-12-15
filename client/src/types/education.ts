export interface Education {
  _id: string;
  institutionName: string;
  degree: string;
  course: string;
  startYear: number;
  endYear: string;
  description: string;
  achievements: string[];
}

export type EducationFormData = Omit<Education, "_id">;
