export const skillCategories = [
  "Frontend",
  "Backend",
  "AI",
  "Cybersecurity",
  "Database",
  "Tools",
  "Development",
  "Concept",
  "Language",
  "Framework",
  "Containerization",
  "Cloud",
  "SEO",
  "Deployment",
] as const;

export type SkillCategory = (typeof skillCategories)[number];

export interface Skill {
  _id: string;
  name: string;
  category: SkillCategory;
  proficiency: number;
  icon?: string;
}
export interface SkillFormData {
  name: string;
  category: SkillCategory;
  proficiency: number;
  icon: string;
}