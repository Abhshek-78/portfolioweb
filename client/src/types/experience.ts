export interface Experience {
  _id: string;
  companyName: string;
  jobTitle: string;
  employmentType: "Internship" | "Job";
  startYear: number;
  endYear: string;
  responsibilities: string[];
  technologies: string[];
}

export type ExperienceFormData = Omit<Experience, "_id">;
