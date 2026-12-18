import { useEffect, useRef, useState } from "react";
import { Minus, Square, Terminal as TerminalIcon, X } from "lucide-react";
import { fetchProjects } from "../../services/projectService";
import { fetchSkills } from "../../services/skillService";
import { fetchPortfolioProfile } from "../../services/portfolioProfileService";
import { fetchEducation, fetchExperiences } from "../../services/careerService";
import { portfolio } from "../../constants/portfolio";
import type { Project } from "../../types/project";
import type { Skill } from "../../types/skill";
import type { PortfolioProfile } from "../../types/portfolioProfile";
import type { Education } from "../../types/education";
import type { Experience } from "../../types/experience";

interface TerminalProps {
  onClose: () => void;
}

interface TerminalData {
  projects: Project[] | null;
  skills: Skill[] | null;
  profile: PortfolioProfile | null;
  education: Education[] | null;
  experiences: Experience[] | null;
}

type DataKey = keyof TerminalData;
type TerminalOutput =
  | { kind: "system"; text: string }
  | { kind: "command"; text: string; path: string }
  | { kind: "result" | "error"; text: string };

const HOME_PATH = "/home/visitor";

const helpText = `Static commands:
  help        Show available commands
  clear       Clear terminal output
  exit        Close terminal
  whoami      Identify the current user
  date        Display the current date
  github      Open GitHub profile
  leetcode    Open LeetCode profile


  about       Display portfolio introduction
  skills      Display current skills
  projects    Display current projects
  education   Display education history
  experience  Display work experience

  ls [path]   List files and directories
  pwd         Show the current directory
  cd [path]   Change directory
  cat <file>  Display a portfolio file
  neofetch    Display portfolio system information
  history     Show commands entered in this session`;

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const formatAbout = (profile: PortfolioProfile | null) => {
  if (!profile) return "";
  return `${portfolio.personal.name}
${profile.role}
${profile.location}

${profile.introduction}`;
};

const formatProjects = (projects: Project[] | null) => {
  if (!projects) return "";
  if (projects.length === 0) return "No projects have been added yet.";

  return projects
    .map((project, index) => {
      const links = [
        project.live ? `Live: ${project.live}` : "",
        project.github ? `GitHub: ${project.github}` : "",
      ].filter(Boolean);

      return [
        `${index + 1}. ${project.title}`,
        `   ${project.description}`,
        `   Technologies: ${project.technologies.join(", ") || "Not specified"}`,
        ...links.map((link) => `   ${link}`),
      ].join("\n");
    })
    .join("\n\n");
};

const formatSkills = (skills: Skill[] | null) => {
  if (!skills) return "";
  if (skills.length === 0) return "No skills have been added yet.";

  const groupedSkills = skills.reduce<Record<string, Skill[]>>((groups, skill) => {
    (groups[skill.category] ??= []).push(skill);
    return groups;
  }, {});

  return Object.entries(groupedSkills)
    .sort(([categoryA], [categoryB]) => categoryA.localeCompare(categoryB))
    .map(
      ([category, categorySkills]) =>
        `${category}:\n${categorySkills
          .map((skill) => `  ${skill.name} (${skill.proficiency}%)`)
          .join("\n")}`,
    )
    .join("\n\n");
};

const formatEducation = (education: Education[] | null) => {
  if (!education) return "";
  if (education.length === 0) return "No education entries have been added yet.";

  return education
    .map((item) => {
      const achievements =
        item.achievements.length > 0
          ? `\nAchievements:\n${item.achievements.map((achievement) => `  - ${achievement}`).join("\n")}`
          : "";

      return [
        `${item.degree}${item.course ? ` — ${item.course}` : ""}`,
        `  ${item.institutionName} (${item.startYear} – ${item.endYear})`,
        item.description ? `  ${item.description}` : "",
        achievements,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");
};

const formatExperiences = (experiences: Experience[] | null) => {
  if (!experiences) return "";
  if (experiences.length === 0) return "No experience entries have been added yet.";

  return experiences
    .map((item) => {
      const responsibilities =
        item.responsibilities.length > 0
          ? `\nResponsibilities:\n${item.responsibilities.map((responsibility) => `  - ${responsibility}`).join("\n")}`
          : "";
      const technologies =
        item.technologies.length > 0
          ? `\nTechnologies: ${item.technologies.join(", ")}`
          : "";

      return [
        `${item.jobTitle} (${item.employmentType})`,
        `  ${item.companyName} (${item.startYear} – ${item.endYear})`,
        responsibilities,
        technologies,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");
};

const normalizePath = (currentPath: string, targetPath: string) => {
  const startingPath =
    targetPath.startsWith("/") || targetPath === "~" ? [] : currentPath.split("/");
  const segments =
    targetPath === "~"
      ? HOME_PATH.split("/").filter(Boolean)
      : startingPath.filter(Boolean);
  const pathParts =
    targetPath === "~"
      ? []
      : targetPath.startsWith("/")
        ? targetPath.split("/").filter(Boolean)
        : targetPath.split("/");

  for (const part of pathParts) {
    if (!part || part === ".") continue;
    if (part === "..") {
      if (segments.length > 2) segments.pop();
      continue;
    }
    segments.push(part);
  }

  return `/${segments.join("/")}`;
};

const getPromptPath = (currentPath: string) =>
  currentPath.startsWith(HOME_PATH)
    ? `~${currentPath.slice(HOME_PATH.length)}`
    : currentPath;

function Terminal({ onClose }: TerminalProps) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [currentPath, setCurrentPath] = useState(HOME_PATH);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<TerminalData>({
    projects: null,
    skills: null,
    profile: null,
    education: null,
    experiences: null,
  });
  const [dataErrors, setDataErrors] = useState<Partial<Record<DataKey, string>>>({});
  const [output, setOutput] = useState<TerminalOutput[]>([
    { kind: "system", text: "Abhishek.dev Portfolio Terminal [Version 2.0.0]" },
    { kind: "system", text: "Loading portfolio data..." },
    { kind: "system", text: "Type 'help' to see available commands." },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadPortfolioData = async () => {
      const results = await Promise.allSettled([
        fetchProjects(),
        fetchSkills(),
        fetchPortfolioProfile(),
        fetchEducation(),
        fetchExperiences(),
      ] as const);
      const [projectsResult, skillsResult, profileResult, educationResult, experienceResult] = results;
      const values: TerminalData = {
        projects: projectsResult.status === "fulfilled" ? projectsResult.value.projects : null,
        skills: skillsResult.status === "fulfilled" ? skillsResult.value.skills : null,
        profile: profileResult.status === "fulfilled" ? profileResult.value : null,
        education: educationResult.status === "fulfilled" ? educationResult.value : null,
        experiences: experienceResult.status === "fulfilled" ? experienceResult.value : null,
      };
      const errors: Partial<Record<DataKey, string>> = {};

      if (projectsResult.status === "rejected") {
        console.error("Failed to load terminal projects data:", projectsResult.reason);
        errors.projects = "Unable to load this data. Check the backend connection and try again later.";
      }
      if (skillsResult.status === "rejected") {
        console.error("Failed to load terminal skills data:", skillsResult.reason);
        errors.skills = "Unable to load this data. Check the backend connection and try again later.";
      }
      if (profileResult.status === "rejected") {
        console.error("Failed to load terminal profile data:", profileResult.reason);
        errors.profile = "Unable to load this data. Check the backend connection and try again later.";
      }
      if (educationResult.status === "rejected") {
        console.error("Failed to load terminal education data:", educationResult.reason);
        errors.education = "Unable to load this data. Check the backend connection and try again later.";
      }
      if (experienceResult.status === "rejected") {
        console.error("Failed to load terminal experience data:", experienceResult.reason);
        errors.experiences = "Unable to load this data. Check the backend connection and try again later.";
      }

      setData(values);
      setDataErrors(errors);
      setLoading(false);
    };

    void loadPortfolioData();
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [output]);

  const getPortfolioResult = (key: DataKey, formatted: string) => {
    if (data[key] === null) {
      return loading
        ? "Portfolio data is still loading..."
        : dataErrors[key] ?? "This portfolio data is unavailable.";
    }
    return formatted;
  };

  const getDirectories = () => {
    const projectFiles = (data.projects ?? []).map(
      (project) => `${slugify(project.title) || "project"}.txt`,
    );
    const skillFiles = (data.skills ?? []).map(
      (skill) => `${slugify(skill.name) || "skill"}.txt`,
    );
    const educationFiles = (data.education ?? []).map(
      (item) => `${slugify(item.institutionName) || "education"}-${item.startYear}.txt`,
    );
    const experienceFiles = (data.experiences ?? []).map(
      (item) => `${slugify(item.companyName) || "experience"}-${item.startYear}.txt`,
    );

    return {
      [HOME_PATH]: [
        "about.txt",
        "contact.txt",
        "README.md",
        "projects/",
        "skills/",
        "education/",
        "experience/",
      ],
      [`${HOME_PATH}/projects`]: projectFiles,
      [`${HOME_PATH}/skills`]: skillFiles,
      [`${HOME_PATH}/education`]: educationFiles,
      [`${HOME_PATH}/experience`]: experienceFiles,
    };
  };

  const getFiles = (): Record<string, string> => {
    const files: Record<string, string> = {
      [`${HOME_PATH}/README.md`]: `Welcome to the portfolio terminal.\n\nThis is a simulated filesystem. Use ls, cd, pwd and cat to explore portfolio data.\nType help to see all available commands.`,
      [`${HOME_PATH}/about.txt`]: getPortfolioResult("profile", formatAbout(data.profile)),
      [`${HOME_PATH}/contact.txt`]: `GitHub: ${portfolio.social.github}\nLinkedIn: ${portfolio.social.linkedin}\nLeetCode: ${portfolio.social.leetcode}\nEmail: ${portfolio.personal.email}`,
    };

    (data.projects ?? []).forEach((project) => {
      files[`${HOME_PATH}/projects/${slugify(project.title) || "project"}.txt`] =
        `${project.title}\n\n${project.description}\n\nTechnologies: ${project.technologies.join(", ")}`;
    });
    (data.skills ?? []).forEach((skill) => {
      files[`${HOME_PATH}/skills/${slugify(skill.name) || "skill"}.txt`] =
        `${skill.name}\nCategory: ${skill.category}\nProficiency: ${skill.proficiency}%`;
    });
    (data.education ?? []).forEach((item) => {
      files[`${HOME_PATH}/education/${slugify(item.institutionName) || "education"}-${item.startYear}.txt`] =
        formatEducation([item]);
    });
    (data.experiences ?? []).forEach((item) => {
      files[`${HOME_PATH}/experience/${slugify(item.companyName) || "experience"}-${item.startYear}.txt`] =
        formatExperiences([item]);
    });

    return files;
  };

  const executeCommand = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const rawCommand = input.trim();
    if (!rawCommand) return;

    const [commandName, ...argumentParts] = rawCommand.split(/\s+/);
    const command = commandName.toLowerCase();
    const argument = argumentParts.join(" ");
    const nextHistory = [...history, rawCommand];
    setHistory(nextHistory);
    setHistoryIndex(-1);
    setInput("");

    if (command === "clear") {
      setOutput([]);
      return;
    }

    if (command === "exit") {
      onClose();
      return;
    }

    const commandPath = getPromptPath(currentPath);
    let result: string;

    switch (command) {
      case "help":
        result = helpText;
        break;
      case "whoami":
        result = "visitor@abhishek.dev";
        break;
      case "date":
        result = new Date().toString();
        break;
      case "github":
        window.open(portfolio.social.github, "_blank", "noopener,noreferrer");
        result = `Opening ${portfolio.social.github}`;
        break;
      case "leetcode":
        window.open(portfolio.social.leetcode, "_blank", "noopener,noreferrer");
        result = `Opening ${portfolio.social.leetcode}`;
        break;
      case "about":
        result = getPortfolioResult("profile", formatAbout(data.profile));
        break;
      case "skills":
        result = getPortfolioResult("skills", formatSkills(data.skills));
        break;
      case "projects":
        result = getPortfolioResult("projects", formatProjects(data.projects));
        break;
      case "education":
        result = getPortfolioResult("education", formatEducation(data.education));
        break;
      case "experience":
        result = getPortfolioResult("experiences", formatExperiences(data.experiences));
        break;
      case "pwd":
        result = currentPath;
        break;
      case "ls": {
        const path = argument ? normalizePath(currentPath, argument) : currentPath;
        const directory = getDirectories()[path as keyof ReturnType<typeof getDirectories>];
        result = directory
          ? directory.length > 0
            ? directory.join("  ")
            : "(empty directory)"
          : `ls: cannot access '${argument || path}': No such directory`;
        break;
      }
      case "cd": {
        const path = normalizePath(currentPath, argument || "~");
        if (Object.hasOwn(getDirectories(), path)) {
          setCurrentPath(path);
          result = "";
        } else {
          result = `cd: no such directory: ${argument || "~"}`;
        }
        break;
      }
      case "cat": {
        if (!argument) {
          result = "cat: missing file operand";
          break;
        }
        const path = normalizePath(currentPath, argument);
        const file = getFiles()[path];
        result =
          file ??
          (dataErrors.projects || dataErrors.skills || dataErrors.education || dataErrors.experiences
            ? `cat: '${argument}': ${dataErrors.projects ?? dataErrors.skills ?? dataErrors.education ?? dataErrors.experiences}`
            : `cat: '${argument}': No such file`);
        break;
      }
      case "neofetch":
        result = `       .--.          visitor@abhishek.dev
      |o_o |         -------------------
      |:_/ |         ${portfolio.personal.name}
     //   \\ \\        ${data.profile?.role ?? (loading ? "Loading profile..." : "Portfolio")}
    (|     | )       Projects: ${data.projects?.length ?? (loading ? "..." : "unavailable")}
   /'\\_   _/\`\\      Skills: ${data.skills?.length ?? (loading ? "..." : "unavailable")}
   \\___)=(___/      Location: ${data.profile?.location ?? (loading ? "..." : "unavailable")}`;
        break;
      case "history":
        result = nextHistory
          .map((entry, index) => `${String(index + 1).padStart(4, " ")}  ${entry}`)
          .join("\n");
        break;
      default:
        result = `Command not found: ${command}\nType 'help' to see available commands.`;
    }

    const isError =
      /^(Command not found|ls:|cd:|cat:)/.test(result) ||
      result.includes("Unable to load this data");

    setOutput((previous) => [
      ...previous,
      { kind: "command", text: rawCommand, path: commandPath },
      ...(result
        ? [{ kind: isError ? "error" as const : "result" as const, text: result }]
        : []),
    ]);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (history.length === 0) return;

      const newIndex =
        historyIndex === -1
          ? history.length - 1
          : Math.max(0, historyIndex - 1);
      setHistoryIndex(newIndex);
      setInput(history[newIndex]);
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex === -1) return;

      const newIndex = historyIndex + 1;
      if (newIndex >= history.length) {
        setHistoryIndex(-1);
        setInput("");
      } else {
        setHistoryIndex(newIndex);
        setInput(history[newIndex]);
      }
    }

    if (event.key === "Escape") onClose();
  };

  const promptPath = getPromptPath(currentPath);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex h-[min(600px,85vh)] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0A0A0C] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 bg-[#141416] px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex gap-2">
              <button
                onClick={onClose}
                aria-label="Close terminal"
                className="transition-colors hover:text-[#FACC15]"
              >
                <X size={15} className="text-red-400" />
              </button>
              <Minus size={15} className="text-green-300" />
              <Square size={13} className="text-white-500" />
            </div>
            <div className="flex items-center gap-2 text-sm text-zinc-300">
              <TerminalIcon size={15} className="text-[#FACC15]" />
              <a
                href="mailto:visitor@abhishek.dev"
                onClick={(event) => event.stopPropagation()}
                className="text-[#FACC15] hover:underline"
              >
                visitor@abhishek.dev
              </a>
              <span className="text-zinc-500">:</span>
              <span className="text-zinc-300">{promptPath}</span>
              <span className="text-[#FACC15]">$</span>
            </div>
          </div>
        </div>

        <div
          className="flex-1 overflow-y-auto p-5 font-mono text-sm leading-7"
          onClick={() => inputRef.current?.focus()}
        >
          <div className="space-y-3">
            {output.map((entry, index) =>
              entry.kind === "command" ? (
                <div key={index} className="flex items-start gap-2">
                  <span className="shrink-0 whitespace-nowrap">
                    <a
                      href="mailto:visitor@abhishek.dev"
                      onClick={(event) => event.stopPropagation()}
                      className="text-[#FACC15] hover:underline"
                    >
                      visitor@abhishek.dev
                    </a>
                    <span className="text-zinc-500">:</span>
                    <span className="text-zinc-300">{entry.path}</span>
                    <span className="text-[#FACC15]">$ </span>
                  </span>
                  <pre className="min-w-0 whitespace-pre-wrap break-words text-zinc-400">
                    {entry.text}
                  </pre>
                </div>
              ) : (
                <pre
                  key={index}
                  className={`ml-1 whitespace-pre-wrap break-words border-l border-white/10 pl-4 ${
                    entry.kind === "system"
                      ? "text-yellow-400"
                      : entry.kind === "error"
                        ? "text-red-300"
                        : "text-green-400"
                  }`}
                >
                  {entry.text}
                </pre>
              ),
            )}
          </div>
          <form onSubmit={executeCommand} className="flex items-center gap-2">
            <span className="shrink-0 whitespace-nowrap">
              <a
                href="mailto:visitor@abhishek.dev"
                onClick={(event) => event.stopPropagation()}
                className="text-[#FACC15] hover:underline"
              >
                visitor@abhishek.dev
              </a>
              <span className="text-zinc-500">:</span>
              <span className="text-zinc-300">{promptPath}</span>
              <span className="text-[#FACC15]">$</span>
            </span>
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent text-[#FACC15] outline-none"
              autoComplete="off"
              spellCheck={false}
              aria-label="Terminal command input"
            />
          </form>
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-white/10 px-4 py-2 text-xs text-zinc-500">
          Type <span className="text-[#FACC15]">help</span> for commands · ESC
          to close · ↑ ↓ for command history
        </div>
      </div>
    </div>
  );
}

export default Terminal;
