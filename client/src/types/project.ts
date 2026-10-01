export interface Project {
  _id: string;
  title: string;
  description: string;
  technologies: string[];
  image?: string;
  github?: string;
  live?: string;
}
export interface ProjectFormData {
  title: string;
  description: string;
  technologies: string;
  github: string;
  live: string;
}
