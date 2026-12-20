import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { faGithub, faLinkedinIn } from "@fortawesome/free-brands-svg-icons";
import { MapPin } from "lucide-react";
import { portfolio } from "../../constants/portfolio";
import type { PortfolioProfile } from "../../types/portfolioProfile";
import { getResumeDownloadUrl } from "../../services/resumeService";

// 1. Import the video asset directly
import heroVideo from "../../assets/videos/rightvideo.mp4";

function Hero({ profile }: { profile: PortfolioProfile }) {
  const [typedName, setTypedName] = useState("");
  const fullName = portfolio.personal.name;

  useEffect(() => {
    let index = 0;
    let isDeleting = false;

    const interval = window.setInterval(() => {
      if (!isDeleting) {
        index += 1;
        setTypedName(fullName.slice(0, index));

        if (index === fullName.length) {
          isDeleting = true;
          window.setTimeout(() => {
            setTypedName("");
          }, 700);
        }
      } else {
        index -= 1;
        setTypedName(fullName.slice(0, index));

        if (index === 0) {
          isDeleting = false;
        }
      }
    }, 115);

    return () => window.clearInterval(interval);
  }, [fullName]);

  return (
    <section   id="home" className="min-h-screen overflow-hidden bg-black text-white mt-0.5 ">
      <div className="grid min-h-screen md:grid-cols-2 pt-0.5">
        {/* Left Column */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex min-h-screen items-center px-6 pb-16 pt-0.1 sm:px-10 md:px-12 lg:px-20"
        >
          <div className="w-full max-w-2xl">
            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="min-h-[1.2em] text-5xl font-black tracking-tight sm:text-6xl md:text-7xl lg:text-8xl"
              aria-label={fullName}
            >
              {typedName.split("").map((character, index) => (
                <motion.span
                  key={`${character}-${index}`}
                  initial={{
                    opacity: 0,
                    x: index % 2 === 0 ? -80 : 80,
                    y: index % 3 === 0 ? -60 : 60,
                    rotate: index % 2 === 0 ? -18 : 18,
                  }}
                  animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 170,
                    damping: 16,
                    delay: 0.02,
                  }}
                  className="inline-block bg-gradient-to-r from-[#FACC15] via-[#fde68a] to-white bg-clip-text text-transparent"
                >
                  {character === " " ? "\u00a0" : character}
                </motion.span>
              ))}
              <span className="ml-2 inline-block h-12 w-[3px] animate-pulse bg-[#FACC15] align-middle sm:h-14 md:h-16" />
            </motion.h1>

            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="mt-3 text-xl font-semibold text-zinc-300 md:text-2xl"
            >
              {profile.role}
            </motion.h2>

            <p className="mt-3 flex items-center gap-2 text-sm text-zinc-400">
              <MapPin size={16} className="text-[#FACC15]" />
              {profile.location}
            </p>

            <motion.p
              initial={{ opacity: 0, x: -28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ delay: 0.25, duration: 0.8 }}
              className="mt-6 max-w-2xl text-2xl leading-8 text-zinc-300 md:text-base"
            >
              {portfolio.personal.tagline}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: 0.35, duration: 0.75 }}
              className="mt-8 flex flex-wrap gap-4"
            >
              <motion.a
                href={getResumeDownloadUrl()}
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="bg-[#FACC15] px-6 py-3 text-sm font-bold text-black shadow-[0_10px_35px_rgba(250,204,21,0.35)]"
              >
                Download Resume
              </motion.a>

              <motion.a
                href={`mailto:${portfolio.personal.email}`}
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="border border-zinc-700 bg-[#161618] px-6 py-3 text-sm font-semibold text-white"
              >
                Contact Me
              </motion.a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ delay: 0.45, duration: 0.7 }}
              className="mt-9 flex items-center gap-5 text-2xl text-white"
            >
              <motion.a
                href={portfolio.social.github}
                target="_blank"
                rel="noreferrer"
                whileHover={{ y: -4, rotate: -8, scale: 1.12 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 350, damping: 15 }}
                className="inline-flex h-10 w-10 items-center justify-center transition-colors hover:text-[#FACC15]"
                aria-label="GitHub"
              >
                <FontAwesomeIcon icon={faGithub} size="lg" />
              </motion.a>
              <motion.a
                href={portfolio.social.linkedin}
                target="_blank"
                rel="noreferrer"
                whileHover={{ y: -4, rotate: 8, scale: 1.12 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 350, damping: 15 }}
                className="inline-flex h-10 w-10 items-center justify-center transition-colors hover:text-[#FACC15]"
                aria-label="LinkedIn"
              >
                <FontAwesomeIcon icon={faLinkedinIn} size="lg" />
              </motion.a>
              <motion.a
                href={`mailto:${portfolio.personal.email}`}
                whileHover={{ y: -4, rotate: -8, scale: 1.12 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 350, damping: 15 }}
                className="inline-flex h-10 w-10 items-center justify-center transition-colors hover:text-[#FACC15]"
                aria-label="Email"
              >
                <FontAwesomeIcon icon={faEnvelope} size="lg" />
              </motion.a>
            </motion.div>
          </div>
        </motion.div>

        {/* Right Column - Video Player */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1 }}
          className="relative min-h-[55vh] md:min-h-screen"
        >
          <video
            src={profile.heroVideo || heroVideo}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}

export default Hero;