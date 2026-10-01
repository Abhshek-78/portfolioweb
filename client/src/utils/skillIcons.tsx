import {
  FaReact,
  FaNodeJs,
  FaPython,
  FaDocker,
  FaJava,
} from "react-icons/fa";

import {
  SiMongodb,
  SiExpress,
  SiJavascript,
  SiTypescript,
  SiTailwindcss,
} from "react-icons/si";

export const skillIcons: Record<
  string,
  React.ComponentType
> = {
  react: FaReact,
  node: FaNodeJs,
  python: FaPython,
  docker: FaDocker,
  java: FaJava,
  mongodb: SiMongodb,
  express: SiExpress,
  javascript: SiJavascript,
  typescript: SiTypescript,
  tailwind: SiTailwindcss,
};