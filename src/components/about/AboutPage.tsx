
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  motion,
  useTransform,
  useMotionValue,
  useSpring,
} from "framer-motion";
import {
  ArrowUpRight,
  RefreshCw,
  Image as ImageIcon,
} from "lucide-react";

import WttHero from "../../components/common/WttHero";
import { apiRequest } from "../../lib/api-client";

/* =====================================================
   TYPES
===================================================== */

type Principle = {
  _id?: string;
  number: string;
  title: string;
  description: string;
  displayOrder?: number;
  isActive?: boolean;
};

type Leader = {
  _id?: string;
  name: string;
  image: string;
  linkedinUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
};

type HeroData = {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  headingLine3: string;
  scrollTarget: string;
  footerText: string;
  isActive: boolean;
};

type WhyWttData = {
  headingLine1: string;
  headingLine2: string;
  headingLine3: string;
  beliefLabel: string;
  description: string;
  signature: string;
  bottomLeft: string;
  bottomRight: string;
  isActive: boolean;
};

type LeadershipData = {
  headingLine1: string;
  headingLine2: string;
  description: string;
  closingStatement: string;
  isActive: boolean;
  leaders: Leader[];
};

type AboutPageData = {
  _id?: string;
  slug?: string;
  hero: HeroData;
  whyWtt: WhyWttData;
  principles: Principle[];
  leadership: LeadershipData;
};

/* =====================================================
   LEADERSHIP IMAGE - CLOUDINARY SUPPORT
===================================================== */

function LeaderImage({ leader }: { leader: Leader }) {
  const [imageError, setImageError] = useState(false);

  // Read Cloudinary URL from MongoDB.
  const imageSrc =
    typeof leader.image === "string" && leader.image.trim()
      ? leader.image.trim()
      : "";

  return (
    <div className="relative aspect-[4/4.8] overflow-hidden border border-white/10 bg-[#111116]">
      {imageSrc && !imageError ? (
        <motion.div
          whileHover={{ scale: 1.06 }}
          transition={{ duration: 0.7 }}
          className="absolute inset-0"
        >
          <Image
            src={imageSrc}
            alt={leader.name || "WTT Leadership"}
            fill
            unoptimized
            sizes="(max-width: 640px) 50vw, 25vw"
            onError={() => setImageError(true)}
            className="object-cover grayscale transition-all duration-700 group-hover:grayscale-0"
          />
        </motion.div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 text-white/30">
          <ImageIcon className="size-8" />
          <span className="text-xs">Image unavailable</span>
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
    </div>
  );
}

/* =====================================================
   MAIN COMPONENT
===================================================== */

export default function AboutPage() {
  const [aboutData, setAboutData] = useState<AboutPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =====================================================
     FETCH ABOUT PAGE API
  ===================================================== */

  const fetchAboutPage = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiRequest<AboutPageData>("/api/about-page", {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      if (!result.data) {
        throw new Error(
          result.message || "About page data is unavailable."
        );
      }

      setAboutData(result.data);
    } catch (err) {
      console.error("ABOUT PAGE FETCH ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading About Us."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  /* =====================================================
     FETCH DATA ON PAGE LOAD
  ===================================================== */

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Intentional initial API fetch.
    void fetchAboutPage();
  }, [fetchAboutPage]);

  /* =====================================================
     MOUSE ANIMATION
  ===================================================== */

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, {
    stiffness: 80,
    damping: 20,
  });

  const smoothY = useSpring(mouseY, {
    stiffness: 80,
    damping: 20,
  });

  const orbX = useTransform(smoothX, [-500, 500], [-35, 35]);
  const orbY = useTransform(smoothY, [-500, 500], [-35, 35]);

  /* =====================================================
     LOADING STATE
  ===================================================== */

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#050509]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#007aff]" />

          <p className="text-sm font-medium tracking-wider text-white/50">
            LOADING ABOUT US...
          </p>
        </div>
      </main>
    );
  }

  /* =====================================================
     ERROR STATE
  ===================================================== */

  if (error || !aboutData) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#050509] px-5">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full border border-red-400/20 bg-red-400/10">
            <RefreshCw className="size-6 text-red-400" />
          </div>

          <h2 className="text-2xl font-bold text-white">
            Unable to load About Us
          </h2>

          <p className="mt-3 text-sm leading-6 text-white/50">
            {error || "About page content is currently unavailable."}
          </p>

          <button
            type="button"
            onClick={() => void fetchAboutPage()}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#007aff] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0066d9]"
          >
            <RefreshCw className="size-4" />
            Try Again
          </button>
        </div>
      </main>
    );
  }

  /* =====================================================
     DATABASE CONTENT
  ===================================================== */

  const { hero, whyWtt, leadership } = aboutData;

  const activePrinciples = (aboutData.principles || [])
    .filter((item) => item.isActive !== false)
    .sort(
      (a, b) =>
        (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
    );

  const activeLeaders = (leadership?.leaders || [])
    .filter((leader) => leader.isActive !== false)
    .sort(
      (a, b) =>
        (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
    );

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <main>
      {/* ================================================
          HERO SECTION
      ================================================ */}

      {hero?.isActive !== false && (
        <section
          id="about-hero"
          data-snap-section
          className="h-[100svh] min-h-[650px] w-full shrink-0 snap-start snap-always overflow-hidden"
        >
          <WttHero
            eyebrow={hero.eyebrow || "WTT / ABOUT US"}
            heading={
              <>
                {hero.headingLine1}
                <br />
                <span className="text-[#0976b2]">
                  {hero.headingLine2}
                </span>
                <br />
                {hero.headingLine3}
              </>
            }
            scrollTarget={hero.scrollTarget || "why-wtt"}
            footerText={hero.footerText || ""}
          />
        </section>
      )}

      {/* ================================================
          WHY WTT SECTION
      ================================================ */}

      {whyWtt?.isActive !== false && (
        <section
          id="why-wtt"
          data-snap-section
          className="relative h-[100svh] min-h-[650px] w-full shrink-0 snap-start snap-always overflow-x-hidden overflow-y-auto bg-[#0976b2] font-sans text-white"
        >
          {/* Background */}

          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 opacity-[0.09] [background-image:linear-gradient(rgba(255,255,255,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.7)_1px,transparent_1px)] [background-size:80px_80px]" />

            <motion.div
              style={{ x: orbX, y: orbY }}
              className="absolute left-1/2 top-1/2 h-[75vw] w-[75vw] max-h-[1150px] max-w-[1150px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.12]"
            />

            <motion.div
              style={{ x: orbX, y: orbY }}
              className="absolute left-1/2 top-1/2 h-[48vw] w-[48vw] max-h-[750px] max-w-[750px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.14]"
            />

            <motion.div
              animate={{
                scale: [1, 1.15, 1],
                opacity: [0.12, 0.25, 0.12],
              }}
              transition={{
                duration: 7,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute left-1/2 top-1/2 size-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20 blur-[140px]"
            />

            <div className="absolute inset-0 opacity-[0.035] mix-blend-overlay">
              <svg className="h-full w-full">
                <filter id="wtt-noise">
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency=".8"
                    numOctaves="4"
                    stitchTiles="stitch"
                  />
                </filter>
                <rect
                  width="100%"
                  height="100%"
                  filter="url(#wtt-noise)"
                />
              </svg>
            </div>

            <div className="absolute left-0 top-0 h-full w-px bg-white/15" />
            <div className="absolute right-0 top-0 h-full w-px bg-white/15" />
          </div>

          {/* Main Content */}

          <div className="relative z-10 mx-auto flex min-h-full w-full max-w-[1700px] flex-col justify-center px-5 py-10 sm:px-8 md:px-10 lg:px-14 xl:px-16">
            {/* Heading and Description */}

            <div className="grid items-center gap-7 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 xl:gap-20">
              <div className="relative">
                <div className="overflow-hidden">
                  <motion.h2
                    initial={{ opacity: 0, y: 90 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      duration: 1,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="wtt-display-title max-w-[1050px] text-[clamp(3.1rem,6.4vw,7.8rem)] uppercase"
                  >
                    {whyWtt.headingLine1}
                    <br />
                    {whyWtt.headingLine2}
                    <br />
                    <span className="text-white/45">
                      {whyWtt.headingLine3}
                    </span>
                  </motion.h2>
                </div>

                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: 90 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="mt-5 h-1 bg-white"
                />
              </div>

              <motion.div
                initial={{ opacity: 0, x: 35 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.85, delay: 0.15 }}
                className="relative lg:mt-4"
              >
                <div className="absolute -left-6 top-0 hidden h-full w-[2px] bg-white/40 lg:block" />

                <div className="mb-4 flex items-center gap-3">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white">
                    {whyWtt.beliefLabel || "Our Belief"}
                  </span>
                  <span className="h-px flex-1 bg-white/30" />
                </div>

                <p className="max-w-[650px] text-[14px] font-medium leading-[1.8] text-white sm:text-base lg:text-[16px]">
                  {whyWtt.description}
                </p>

                <div className="mt-6 flex items-center gap-4">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                    {whyWtt.signature || "Walk The Talk"}
                  </span>

                  <ArrowUpRight size={17} className="text-white" />
                </div>
              </motion.div>
            </div>

            {/* Principles */}

            <div className="mt-8 grid grid-cols-1 border-l border-t border-white/30 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4">
              {activePrinciples.map((principle, index) => (
                <motion.article
                  key={principle._id || principle.number}
                  initial={{ opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.7,
                    delay: index * 0.1,
                  }}
                  className="group relative flex min-h-[180px] flex-col overflow-hidden border-b border-r border-white/30 bg-white/[0.025] p-5 transition-all duration-500 hover:bg-[#050509] sm:min-h-[200px] sm:p-6 lg:min-h-[220px] xl:min-h-[240px]"
                >
                  <span className="pointer-events-none absolute -right-2 top-8 text-[100px] font-black leading-none tracking-[-0.1em] text-white/[0.045] transition-all duration-700 group-hover:scale-110 group-hover:text-white/[0.09]">
                    {principle.number}
                  </span>

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="text-[11px] font-semibold tracking-[0.25em] text-white">
                      {principle.number}
                    </span>

                    <div className="flex size-8 items-center justify-center rounded-full border border-white/40 text-white transition-all duration-500 group-hover:border-white group-hover:bg-white group-hover:text-black">
                      <ArrowUpRight size={16} strokeWidth={1.5} />
                    </div>
                  </div>

                  <div className="relative z-10 mt-auto pt-7">
                    <h3 className="max-w-[260px] text-[19px] font-semibold leading-[1.12] tracking-[-0.045em] text-white transition-transform duration-500 group-hover:translate-x-1 sm:text-[21px]">
                      {principle.title}
                    </h3>

                    <p className="mt-3 max-w-[320px] text-[12px] font-normal leading-[1.75] text-white/80">
                      {principle.description}
                    </p>
                  </div>

                  <div className="absolute bottom-0 left-0 h-[3px] w-full origin-left scale-x-0 bg-white transition-transform duration-500 group-hover:scale-x-100" />
                </motion.article>
              ))}
            </div>

            {/* Bottom Statement */}

            <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white">
                {whyWtt.bottomLeft}
              </p>

              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white">
                {whyWtt.bottomRight}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ================================================
          LEADERSHIP SECTION
      ================================================ */}

      {leadership?.isActive !== false && (
        <section
          id="leadership"
          data-snap-section
          className="relative h-[100svh] min-h-[650px] w-full shrink-0 snap-start snap-always overflow-x-hidden overflow-y-auto bg-[#050509] font-sans"
        >
          {/* Background Grid */}

          <div className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:linear-gradient(rgba(255,255,255,.45)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.45)_1px,transparent_1px)] [background-size:80px_80px]" />

          <div className="relative z-10 mx-auto flex min-h-full w-full max-w-[1600px] flex-col justify-center px-6 py-10 sm:px-10 lg:px-16">
            {/* Section Introduction */}

            <div className="mb-7 grid gap-6 lg:mb-9 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <div className="overflow-hidden">
                  <motion.h2
                    initial={{ opacity: 0, y: 100 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.9,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="wtt-display-title max-w-[900px] text-[clamp(3.2rem,6vw,7.2rem)] uppercase"
                  >
                    {leadership.headingLine1}
                    <br />
                    <span className="text-[#0976b2]">
                      {leadership.headingLine2}
                    </span>
                  </motion.h2>
                </div>
              </div>

              <div className="border-l border-[#0976b2]/40 pl-5 sm:pl-7 lg:col-span-4">
                <p className="text-base font-medium leading-7 text-white/90 sm:text-lg">
                  {leadership.description}
                </p>
              </div>
            </div>

            {/* Leadership Cards */}

            {activeLeaders.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
                {activeLeaders.map((leader, index) => (
                  <motion.article
                    key={leader._id || `${leader.name}-${index}`}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.7,
                      delay: index * 0.1,
                    }}
                    className="group"
                  >
                    {/* Leader Image */}

                    <LeaderImage leader={leader} />

                    {/* Leader Details */}

                    <div className="flex items-center justify-between gap-3 border-b border-white/10 py-3">
                      <h3 className="min-w-0 flex-1 text-base font-semibold uppercase leading-tight tracking-[-0.05em] text-white transition-colors duration-300 group-hover:text-[#0976b2] sm:text-xl lg:text-2xl">
                        {leader.name}
                      </h3>

                      {leader.linkedinUrl && (
                        <a
                          href={leader.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${leader.name} LinkedIn profile`}
                          className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/20 text-white/70 transition-all hover:border-[#0976b2] hover:bg-[#0976b2] hover:text-white"
                        >
                          <ArrowUpRight size={16} />
                        </a>
                      )}
                    </div>
                  </motion.article>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-white/40">
                Leadership information will be updated soon.
              </div>
            )}

            {/* Closing Statement */}

            <p className="mt-8 text-center text-xs italic leading-6 text-white/65 sm:text-sm">
              {leadership.closingStatement}
            </p>
          </div>
        </section>
      )}
    </main>
  );
}
