export interface Skill {
  _id: string;
  name: string;
  category: string;
  proficiency: number;
  icon?: string;
}
export interface SkillFormData {
  name: string;
  category: string;
  proficiency: number;
  icon: string;
}