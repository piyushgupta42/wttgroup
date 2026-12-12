
"use client";

import { motion } from "framer-motion";
import { ArrowDown, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { HomeHeroContent } from "../../types/home";

const DESKTOP_VIDEO =
  "https://res.cloudinary.com/crggfhx9/video/upload/f_auto,q_auto/v1797054037/WTT_Showreel_final.mp4";

const MOBILE_VIDEO =
  "https://wttgroup.in/wtt/videos/wtt-showreel-mobile.mp4";

export default function HeroSection({
  content,
}: {
  content: HomeHeroContent;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Select the correct video based on the visitor's device.
  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");

    const updateVideoSource = () => {
      const selectedVideo = mediaQuery.matches
        ? MOBILE_VIDEO
        : DESKTOP_VIDEO;

      setVideoSrc((current) =>
        current === selectedVideo ? current : selectedVideo
      );

      setVideoLoaded(false);
    };

    updateVideoSource();

    mediaQuery.addEventListener("change", updateVideoSource);

    return () => {
      mediaQuery.removeEventListener("change", updateVideoSource);
    };
  }, []);

  // Start video loading and playback as soon as its source is available.
  useEffect(() => {
    const video = videoRef.current;

    if (!video || !videoSrc) return;

    video.load();

    video.play().catch((error) => {
      console.warn("WTT hero video autoplay:", error);
    });
  }, [videoSrc]);

  // Scroll animation.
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

  if (!content.isActive) return null;

  return (
    <section
      id="home"
      className="relative min-h-[100svh] w-full overflow-hidden bg-black text-white"
    >
      {/* Hero video */}
      <div className="absolute inset-0">
        {videoSrc && (
          <video
            ref={videoRef}
            key={videoSrc}
            src={videoSrc}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              videoLoaded ? "opacity-100" : "opacity-0"
            }`}
            autoPlay
            muted={isMuted}
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            onLoadedData={() => setVideoLoaded(true)}
            onError={() => {
              console.error("Unable to load WTT hero video:", videoSrc);
            }}
          />
        )}
      </div>

      {/* Loading background */}
      <div className="absolute inset-0 bg-black" />

      {/* Video overlay */}
      <div className="pointer-events-none absolute inset-0 bg-black/45" />

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_50%,rgba(0,122,255,0.35),transparent_35%)]" />

      {/* Hero content */}
      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1600px] flex-col justify-end px-6 pb-16 md:px-10 md:pb-20 lg:px-16">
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
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        </div>
      </div>

      {/* Bottom accent */}
      <div className="absolute bottom-0 left-0 h-[3px] w-full bg-[#007aff]" />
    </section>
  );
}
