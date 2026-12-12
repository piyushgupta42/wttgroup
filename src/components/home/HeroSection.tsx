
"use client";

import { motion } from "framer-motion";
import { ArrowDown, Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";
import type { HomeHeroContent } from "../../types/home";

const DESKTOP_VIDEO =
  "https://res.cloudinary.com/crggfhx9/video/upload/v1797054037/WTT_Showreel_final.mp4";

const MOBILE_VIDEO =
  "https://wttgroup.in/wtt/videos/wtt-showreel-mobile.mp4";

export default function HeroSection({
  content,
}: {
  content: HomeHeroContent;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleVideoReady = (
    event: SyntheticEvent<HTMLVideoElement>
  ) => {
    const video = event.currentTarget;

    if (video.paused) {
      video.play().catch((error) => {
        console.error("WTT hero video playback failed:", error);
      });
    }
  };

  if (!content.isActive) return null;

  return (
    <section
      id="home"
      className="relative min-h-[100svh] w-full overflow-hidden bg-black text-white"
    >
      {/* Desktop video */}
      <video
        className="absolute inset-0 z-0 hidden h-full w-full object-cover md:block"
        autoPlay
        muted={isMuted}
        defaultMuted
        loop
        playsInline
        preload="auto"
        onCanPlay={handleVideoReady}
        onError={(event) => {
          console.error(
            "Desktop hero video error:",
            event.currentTarget.error
          );
        }}
      >
        <source src={DESKTOP_VIDEO} type="video/mp4" />
      </video>

      {/* Mobile video */}
      <video
        className="absolute inset-0 z-0 h-full w-full object-cover md:hidden"
        autoPlay
        muted={isMuted}
        defaultMuted
        loop
        playsInline
        preload="auto"
        onCanPlay={handleVideoReady}
        onError={(event) => {
          console.error(
            "Mobile hero video error:",
            event.currentTarget.error
          );
        }}
      >
        <source src={MOBILE_VIDEO} type="video/mp4" />
      </video>

      {/* Video overlays */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-black/45" />

      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_80%_50%,rgba(0,122,255,0.35),transparent_35%)]" />

      {/* Hero content */}
      <div className="relative z-20 mx-auto flex min-h-[100svh] max-w-[1600px] flex-col justify-end px-6 pb-16 md:px-10 md:pb-20 lg:px-16">
        <div className="max-w-[1250px]">
          {(content.eyebrow ||
            content.headline ||
            content.accentText ||
            content.description) && (
            <div className="mb-10">
              {content.eyebrow && (
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-white/65">
                  {content.eyebrow}
                </p>
              )}

              {(content.headline || content.accentText) && (
                <h1 className="text-[clamp(3rem,9vw,8rem)] font-semibold leading-[0.86] tracking-[-0.07em]">
                  {content.headline}

                  {content.accentText && (
                    <>
                      <br />
                      <span className="text-[#0976b2]">
                        {content.accentText}
                      </span>
                    </>
                  )}
                </h1>
              )}

              {content.description && (
                <p className="mt-6 max-w-2xl text-base leading-7 text-white/65">
                  {content.description}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mt-14 flex items-end justify-between">
          {/* Scroll button */}
          <motion.button
            type="button"
            animate={{ y: scrolled ? 5 : 0 }}
            transition={{ duration: 0.4 }}
            onClick={() => {
              document.getElementById("what-we-do")?.scrollIntoView({
                behavior: "smooth",
              });
            }}
            className="group flex items-center gap-4 text-[10px] uppercase tracking-[0.3em] text-white/70"
          >
            {content.scrollText || "Scroll to explore"}

            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 transition-all duration-300 group-hover:border-[#007aff] group-hover:bg-[#007aff]">
              <ArrowDown size={15} />
            </span>
          </motion.button>

          {/* Sound toggle */}
          <button
            type="button"
            onClick={() => setIsMuted((previous) => !previous)}
            aria-label={isMuted ? "Enable sound" : "Mute sound"}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white backdrop-blur-sm hover:bg-[#007aff]"
          >
            {isMuted ? (
              <VolumeX size={18} />
            ) : (
              <Volume2 size={18} />
            )}
          </button>
        </div>
      </div>

      {/* Bottom accent */}
      <div className="absolute bottom-0 left-0 z-30 h-[3px] w-full bg-[#007aff]" />
    </section>
  );
}
