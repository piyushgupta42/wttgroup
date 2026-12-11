"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { FaLinkedin } from "react-icons/fa6";
import { apiRequest } from "../../lib/api-client";

/* ============================================================
   TYPES
============================================================ */

type TeamMember = {
  _id: string;
  name: string;
  role: string;
  image: string;
  linkedinUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
};

type ChangemakersHero = {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  headingLine3: string;
  description: string;
  buttonText: string;
  buttonTarget: string;
  watermark: string;
  cardEyebrow: string;
  cardStatement1: string;
  cardStatement2: string;
  cardStatement3: string;
  cardHeading1: string;
  cardHeading2: string;
  cardHeading3: string;
  cardFooter: string;
  floatingLabel: string;
  floatingValue: string;
  isActive: boolean;
  teamMembersTitle1: string;
  teamMembersTitle2: string;
  teamMembersDescription: string;
};

/* ============================================================
   BASE PATH HELPERS
============================================================ */

const BASE_PATH = (
  process.env.NEXT_PUBLIC_BASE_PATH || ""
).replace(/\/$/, "");

const TEAM_API_URL = `${BASE_PATH}/api/changemakers`;
const HERO_API_URL = `${BASE_PATH}/api/changemakers-page`;

function getImageUrl(imagePath: string): string {
  if (!imagePath) return "";

  // External image URLs should not be prefixed.
  if (
    /^(https?:)?\/\//i.test(imagePath) ||
    imagePath.startsWith("data:")
  ) {
    return imagePath;
  }

  // Avoid adding the base path twice.
  if (
    BASE_PATH &&
    (imagePath === BASE_PATH ||
      imagePath.startsWith(`${BASE_PATH}/`))
  ) {
    return imagePath;
  }

  const normalizedPath = imagePath.startsWith("/")
    ? imagePath
    : `/${imagePath}`;

  return `${BASE_PATH}${normalizedPath}`;
}

/* ============================================================
   DEFAULT HERO CONTENT
============================================================ */

const DEFAULT_HERO: ChangemakersHero = {
  eyebrow: "WTT / CHANGEMAKERS",
  headingLine1: "THE PEOPLE",
  headingLine2: "WHO",
  headingLine3: "WALK THE TALK.",
  description:
    "The thinkers, doers, problem-solvers and go-getters. Turning ideas into real-world experiences.",
  buttonText: "MEET THE CHANGEMAKERS",
  buttonTarget: "#team",
  watermark: "WTT",
  cardEyebrow: "WTT / STRENGTH",
  cardStatement1: "One Team",
  cardStatement2: "One Vision",
  cardStatement3: "One Promise.",
  cardHeading1: "Changemakers",
  cardHeading2: "Creating",
  cardHeading3: "Impact.",
  cardFooter: "PEOPLE / IDEAS / CULTURE",
  floatingLabel: "Our Force",
  floatingValue: "ONE",
  isActive: true,
  teamMembersTitle1: "CHANGE",
  teamMembersTitle2: "MAKERS",
  teamMembersDescription:
    "From strategy and creativity to client partnerships and on-ground execution, it takes committed people working together to bring every campaign to life. Meet the team that puts the WTT promise into action, every single day.",
};

/* ============================================================
   MAIN PAGE
============================================================ */

export default function TeamPage() {
  const [squad, setSquad] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // HERO CONTENT STATE
  const [hero, setHero] =
    useState<ChangemakersHero>(DEFAULT_HERO);

  const [heroError, setHeroError] = useState("");

  /* ==========================================================
     FETCH HERO CONTENT FROM MONGODB
  ========================================================== */

  const fetchHeroContent = useCallback(async () => {
    try {
      setHeroError("");

      const result = await apiRequest<Partial<ChangemakersHero>>(HERO_API_URL, {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
        },
      });

      // Merge saved values with defaults.
      // This also supports older MongoDB documents
      // that may not contain every hero field.
      setHero({
        ...DEFAULT_HERO,
        ...(result.data || {}),
      });
    } catch (err) {
      console.error("Changemakers hero fetch error:", err);

      setHeroError(
        err instanceof Error
          ? err.message
          : "Unable to load hero content."
      );

      // Keep the default hero visible if API fails.
      setHero(DEFAULT_HERO);
    }
  }, []);

  /* ==========================================================
     FETCH TEAM MEMBERS FROM MONGODB
  ========================================================== */

  const fetchTeamMembers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiRequest<TeamMember[]>(TEAM_API_URL, {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
        },
      });

      const activeMembers = Array.isArray(result.data)
        ? result.data.filter(
            (member) => member.isActive !== false
          )
        : [];

      setSquad(activeMembers);
    } catch (err) {
      console.error("Changemakers team fetch error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading the team."
      );

      setSquad([]);
    } finally {
      setLoading(false);
    }
  }, []);

  /* ==========================================================
     INITIAL DATA FETCH
  ========================================================== */

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- This effect intentionally syncs fetched or updated server data.
    void fetchHeroContent();
    void fetchTeamMembers();
  }, [fetchHeroContent, fetchTeamMembers]);

  /* ==========================================================
     SCROLL TO TEAM
  ========================================================== */

  const scrollToTeam = () => {
    const target = hero.buttonTarget || "#team";

    // Only allow a simple element ID target.
    const targetId = target.replace(/^#/, "");

    document.getElementById(targetId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <main className="overflow-hidden bg-[#050509] font-sans text-white">

      {/* =====================================================
          HERO SECTION - DYNAMIC MONGODB CONTENT
      ===================================================== */}

      {hero.isActive && (
        <section className="relative min-h-[100svh] overflow-hidden bg-[#050509]">

          {/* Background Grid */}
          <div className="pointer-events-none absolute inset-0 opacity-[0.055]">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,.3) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.3) 1px,transparent 1px)",
                backgroundSize: "100px 100px",
              }}
            />
          </div>

          {/* Animated Glow */}
          <motion.div
            animate={{
              x: [0, 60, 0],
              y: [0, -40, 0],
              scale: [1, 1.15, 1],
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute right-[-15%] top-[10%] h-[55vw] w-[55vw] rounded-full bg-[#0976b2]/20 blur-[150px]"
          />

          <motion.div
            animate={{
              opacity: [0.15, 0.35, 0.15],
              scale: [0.9, 1.15, 0.9],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute right-[12%] top-[28%] h-[25vw] w-[25vw] rounded-full bg-[#0976b2] blur-[120px]"
          />

          {/* Dynamic Background Typography */}
          <div className="pointer-events-none absolute bottom-[-4vw] right-[-4vw] select-none">
            <span className="whitespace-nowrap text-[25vw] font-black leading-none tracking-[-0.1em] text-white/[0.025]">
              {hero.watermark}
            </span>
          </div>

          {/* Hero Content */}
          <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1600px] items-center px-6 pb-16 pt-32 sm:px-10 lg:px-16">
            <div className="grid w-full items-center gap-12 lg:grid-cols-12">

              {/* LEFT CONTENT */}
              <motion.div
                initial={{ opacity: 0, x: -60 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="lg:col-span-7"
              >
                {/* Dynamic Eyebrow */}
                <div className="mb-8 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.3em] text-[#0976b2]">
                  <span className="h-px w-12 bg-[#0976b2]" />
                  {hero.eyebrow}
                </div>

                {/* Dynamic Main Heading */}
                <div className="overflow-hidden">
                  <motion.h1
                    initial={{ opacity: 0, y: 100 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{
                      once: true,
                      amount: 0.2,
                    }}
                    transition={{
                      duration: 0.9,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="wtt-display-title max-w-[900px] text-[clamp(3.4rem,8vw,8rem)] uppercase"
                  >
                    {hero.headingLine1}
                    <br />

                    <span className="text-[#0976b2]">
                      {hero.headingLine2}
                    </span>

                    <br />

                    {hero.headingLine3}
                  </motion.h1>
                </div>

                {/* Dynamic Description and CTA */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.55,
                    duration: 0.8,
                  }}
                  className="mt-8 flex max-w-[650px] flex-col justify-between gap-6 border-t border-white/10 pt-6 sm:mt-10 md:flex-row md:items-end"
                >
                  <p className="max-w-xl text-base font-normal leading-[1.8] text-white/55 sm:text-lg">
                    {hero.description}
                  </p>

                  <button
                    type="button"
                    onClick={scrollToTeam}
                    className="group flex shrink-0 cursor-pointer items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-white/50 transition-colors duration-300 hover:text-white"
                  >
                    <span>{hero.buttonText}</span>

                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 transition-all duration-300 group-hover:border-[#007aff] group-hover:bg-[#007aff] group-hover:text-white">
                      <ArrowDown
                        size={17}
                        className="transition-transform duration-300 group-hover:translate-y-1"
                      />
                    </span>
                  </button>
                </motion.div>
              </motion.div>

              {/* RIGHT HERO VISUAL */}
              <motion.div
                initial={{
                  opacity: 0,
                  scale: 0.8,
                  rotate: 4,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  rotate: 0,
                }}
                transition={{
                  duration: 1.1,
                  delay: 0.25,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative hidden min-h-[600px] lg:col-span-5 lg:block"
              >
                {/* Outer Ring */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 35,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute left-1/2 top-1/2 h-[470px] w-[470px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#0976b2]/20"
                />

                {/* Inner Ring */}
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{
                    duration: 45,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute left-1/2 top-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10"
                />

                {/* Central Card */}
                <motion.div
                  animate={{
                    y: [0, -10, 0],
                    rotate: [-2, 2, -2],
                  }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute left-1/2 top-1/2 z-20 w-[310px] -translate-x-1/2 -translate-y-1/2"
                >
                  <div className="border border-white/15 bg-[#0c0d12] p-3 shadow-2xl">

                    <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
                      <span className="text-[9px] font-semibold uppercase tracking-[0.25em] text-white/30">
                        {hero.cardEyebrow}
                      </span>
                    </div>

                    <div className="relative flex h-[250px] flex-col justify-between overflow-hidden bg-[#0976b2] p-6">

                      <div className="absolute right-[-40px] top-[-40px] h-32 w-32 rounded-full border border-white/30" />

                      <div className="absolute bottom-[-80px] left-[-30px] h-52 w-52 rounded-full border border-white/20" />

                      {/* Dynamic Statements */}
                      <span className="relative z-10 text-[10px] font-bold uppercase tracking-[0.25em] text-white/70">
                        {hero.cardStatement1}
                        <br />
                        {hero.cardStatement2}
                        <br />
                        {hero.cardStatement3}
                      </span>

                      {/* Dynamic Card Heading */}
                      <span className="relative z-10 text-2xl font-semibold uppercase leading-[0.85] tracking-[-0.07em]">
                        {hero.cardHeading1}
                        <br />
                        {hero.cardHeading2}
                        <br />
                        {hero.cardHeading3}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/30">
                        {hero.cardFooter}
                      </span>

                      <ArrowUpRight
                        size={18}
                        className="text-[#0976b2]"
                      />
                    </div>
                  </div>
                </motion.div>

                {/* Dynamic Floating Card */}
                <div className="absolute bottom-[18%] right-0 z-30 border border-[#0976b2]/30 bg-[#07142a]/90 p-5 backdrop-blur-xl">
                  <div className="mb-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#0976b2]">
                    {hero.floatingLabel}
                  </div>

                  <div className="text-3xl font-semibold tracking-[-0.06em]">
                    {hero.floatingValue}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================
          TEAM SECTION - DYNAMIC MONGODB DATA
      ===================================================== */}

      <section
        id="team"
        className="scroll-mt-20 bg-[#f3f3f0] py-24 text-[#050509] sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1600px] px-6 sm:px-10 lg:px-16">

          {/* Section Heading */}
          <div className="mb-16 flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
            <div>
              <h2 className="wtt-display-title uppercase">
                <span className="text-black/15">
                  {hero.teamMembersTitle1}
                </span>

                <span className="block text-[#0976b2]">
                  {hero.teamMembersTitle2}
                </span>
              </h2>
            </div>

            <div className="max-w-md">
              <p className="text-base font-normal leading-relaxed text-black/50 sm:text-lg">
                {hero.teamMembersDescription}
              </p>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="aspect-[0.78/1] animate-pulse bg-black/10"
                />
              ))}
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="border border-red-200 bg-white p-8 text-center">
              <p className="text-sm text-red-600">
                {error}
              </p>

              <button
                type="button"
                onClick={fetchTeamMembers}
                className="mt-5 bg-[#007aff] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#0066d6]"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && squad.length === 0 && (
            <div className="border border-black/10 bg-white px-6 py-16 text-center">
              <h3 className="text-xl font-semibold uppercase tracking-tight">
                Our team is coming soon
              </h3>

              <p className="mt-3 text-sm text-black/50">
                Team profiles will appear here once they are published.
              </p>
            </div>
          )}

          {/* Dynamic Team Grid */}
          {!loading && !error && squad.length > 0 && (
            <motion.div
              layout
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4"
            >
              {squad.map((member, index) => (
                <SquadCard
                  key={member._id}
                  member={member}
                  index={index}
                />
              ))}
            </motion.div>
          )}

          {/* Section Footer */}
          <div className="mt-10 flex items-center justify-between border-t border-black/10 pt-5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/30">
              WTT / THE CHANGEMAKERS
            </span>

            {!loading && !error && squad.length > 0 && (
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/30">
                {squad.length} PEOPLE
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Optional: Hero API warning in development only */}
      {process.env.NODE_ENV === "development" && heroError && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm rounded-lg border border-red-500/30 bg-black/90 p-3 text-xs text-red-300 shadow-xl">
          Hero content could not be loaded. Showing default content.
          <div className="mt-1 break-words text-white/50">
            {heroError}
          </div>
        </div>
      )}
    </main>
  );
}

/* ============================================================
   SQUAD CARD
============================================================ */

function SquadCard({
  member,
  index,
}: {
  member: TeamMember;
  index: number;
}) {
  const [hovered, setHovered] = useState(false);
  const [imageError, setImageError] = useState(false);

  const imageUrl = getImageUrl(member.image);

  return (
    <motion.article
      layout
      initial={{
        opacity: 0,
        y: 50,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.55,
        delay: (index % 8) * 0.04,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative overflow-hidden bg-[#111116]"
    >
      <div className="relative aspect-[0.78/1] overflow-hidden">

        {/* Team Member Image */}
        <motion.div
          animate={{
            scale: hovered ? 1.1 : 1,
          }}
          transition={{
            duration: 0.8,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute inset-0"
        >
          {imageUrl && !imageError ? (
            <Image
              src={imageUrl}
              alt={member.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover grayscale transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:grayscale-0"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#151922] text-5xl font-bold uppercase text-white/20">
              {member.name?.charAt(0) || "W"}
            </div>
          )}
        </motion.div>

        {/* Image Overlay */}
        <motion.div
          animate={{
            opacity: hovered ? 0.85 : 0.65,
          }}
          className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent"
        />

        {/* Hover Glow */}
        <motion.div
          animate={{
            opacity: hovered ? 0.45 : 0,
            scale: hovered ? 1.2 : 0.8,
          }}
          className="absolute bottom-[-80px] right-[-80px] h-64 w-64 rounded-full bg-[#0976b2] blur-[90px]"
        />

        {/* Top Arrow */}
        <motion.div
          animate={{
            rotate: hovered ? 45 : 0,
            scale: hovered ? 1.08 : 1,
          }}
          transition={{
            duration: 0.4,
          }}
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-black"
        >
          <ArrowUpRight size={17} />
        </motion.div>

        {/* Member Details */}
        <div className="absolute bottom-0 left-0 right-0 z-10 p-4 sm:p-5">
          <motion.h3
            animate={{
              y: hovered ? -2 : 0,
            }}
            className="pr-2 text-lg font-semibold uppercase leading-[0.9] tracking-[-0.04em] text-white sm:text-xl lg:text-2xl"
          >
            {member.name}
          </motion.h3>

          <div className="mt-3 flex min-h-10 items-center justify-between gap-3">
            <span className="max-w-[calc(100%-3rem)] text-[8px] font-medium uppercase tracking-[0.12em] text-white/65 sm:text-[9px]">
              {member.role}
            </span>

            {member.linkedinUrl && (
              <a
                href={member.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View ${member.name} on LinkedIn`}
                onClick={(event) => event.stopPropagation()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 bg-[#0A66C2] text-white shadow-lg transition-all duration-300 hover:scale-110 hover:bg-[#004182]"
              >
                <FaLinkedin size={17} />
              </a>
            )}
          </div>
        </div>

        {/* Hover Border */}
        <motion.div
          animate={{
            opacity: hovered ? 1 : 0,
          }}
          className="pointer-events-none absolute inset-0 border-2 border-[#0976b2]"
        />
      </div>
    </motion.article>
  );
}
