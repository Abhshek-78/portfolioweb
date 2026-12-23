import { useEffect, useState } from "react";
import Hero from "../../components/home/Hero";
import Skills from "../../components/Skills/Skills";
import Project from "../project/Project";
import About from "../../components/about/about";
import { about } from "../../constants/about";
import { portfolio } from "../../constants/portfolio";
import { fetchPortfolioProfile } from "../../services/portfolioProfileService";
import { fetchEducation, fetchExperiences } from "../../services/careerService";
import { education as legacyEducation } from "../../constants/about";
import type { PortfolioProfile } from "../../types/portfolioProfile";
import type { Education } from "../../types/education";
import type { Experience } from "../../types/experience";
import PortfolioGuide from "../../components/chatbot/PortfolioGuide";
import { fetchCertificates } from "../../services/certificateService";
import type { Certificate } from "../../types/certificate";

const initialEducation: Education[] = legacyEducation.map((item) => {
  const [startYear, endYear] = item.year.split(" - ");
  return {
    _id: `legacy-${item.id}`,
    institutionName: item.college.trim(),
    degree: item.degree.trim(),
    course: "",
    startYear: Number(startYear),
    endYear: endYear || startYear,
    description: "",
    achievements: [],
  };
});

const defaultProfile: PortfolioProfile = {
  introduction: about.introduction.trim(),
  role: portfolio.personal.role,
  location: portfolio.personal.location.trim(),
  heroVideo: "",
};

function Home() {
  const [profile, setProfile] = useState(defaultProfile);
  const [education, setEducation] = useState(initialEducation);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setProfile(await fetchPortfolioProfile());
      } catch (error) {
        console.error("Failed to load portfolio profile:", error);
      }
    };

    void loadProfile();

    const loadCareer = async () => {
      try {
        const [educationEntries, experienceEntries] = await Promise.all([
          fetchEducation(),
          fetchExperiences(),
        ]);
        setEducation(educationEntries);
        setExperiences(experienceEntries);
      } catch (error) {
        console.error("Failed to load education and experience:", error);
      }
    };

    void loadCareer();

    const loadCertificates = async () => {
      try {
        setCertificates(await fetchCertificates());
      } catch (error) {
        console.error("Failed to load certificates:", error);
      }
    };

    void loadCertificates();
  }, []);

  return (
    <>
      <Hero profile={profile} />
      <Skills />
      <About
        introduction={profile.introduction}
        education={education}
        experiences={experiences}
        certificates={certificates}
      />
      <Project />
      <PortfolioGuide />

    </>
  );
}

export default Home;
