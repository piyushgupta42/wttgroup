
"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type {
  HomeRecognitionItem,
  HomeRecognitionsContent,
} from "../../types/home";

const AUTO_PLAY_DELAY = 4500;
const SLIDE_DURATION = 0.9;
const FALLBACK_IMAGE = "/images/awards/default-award.png";

function AwardCard({
  award,
  active,
  onClick,
}: {
  award: HomeRecognitionItem;
  active: boolean;
  onClick: () => void;
}) {
  // Supports Cloudinary URLs stored in MongoDB.
  const imageSrc =
    typeof award.image === "string" && award.image.trim()
      ? award.image.trim()
      : FALLBACK_IMAGE;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={`${award.award}: ${award.title}`}
      aria-pressed={active}
      animate={{
        scale: active ? 1.1 : 0.84,
        opacity: active ? 1 : 0.48,
        y: active ? -10 : 0,
      }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className={`
        group relative flex h-[280px] w-[175px]
        shrink-0 flex-col overflow-hidden rounded-[20px]
        border text-left transform-gpu
        sm:h-[315px] sm:w-[205px]
        lg:h-[345px] lg:w-[225px]
        ${
          active
            ? "z-20 border-[#3289dc] bg-[#142f78] shadow-[0_25px_65px_rgba(0,0,0,0.65)]"
            : "z-10 border-white/10 bg-[#17476b]"
        }
      `}
    >
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 opacity-[0.08]
          [background-image:linear-gradient(rgba(255,255,255,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.7)_1px,transparent_1px)]
          [background-size:35px_35px]
        "
      />

      <div className="relative z-10 flex h-[145px] items-center justify-center px-5 pt-5 sm:h-[165px] lg:h-[185px]">
        <div className="relative h-full w-full">
          <Image
            src={imageSrc}
            alt={`${award.award} — ${award.title}`}
            fill
            sizes="(max-width: 640px) 175px, (max-width: 1024px) 205px, 225px"
            className="object-contain transition-transform duration-700 group-hover:scale-105"
          />
        </div>
      </div>

      <div className="relative z-10 mt-auto border-t border-white/15 px-4 py-4 sm:px-5 sm:py-5">
        <p className="text-[8px] font-medium uppercase tracking-[0.2em] text-white/60">
          {award.organization}
        </p>

        <h3 className="mt-3 text-[16px] font-semibold uppercase leading-[1.08] tracking-[-0.035em] text-white sm:text-[19px]">
          {award.award}
        </h3>

        <p className="mt-3 min-h-[28px] text-[10px] uppercase leading-[1.5] text-white/70">
          {award.title}
        </p>

        <motion.div
          aria-hidden="true"
          animate={{ scaleX: active ? 1 : 0 }}
          transition={{ duration: 0.5 }}
          className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-[#55aaff]"
        />
      </div>
    </motion.button>
  );
}

export default function AwardsSection({
  content,
}: {
  content: HomeRecognitionsContent;
}) {
  const awards = content.recognitions.filter(
    (item) => item.isActive && item.award && item.image
  );

  const totalAwards = awards.length;
  const carouselAwards = [...awards, ...awards, ...awards];

  const [carouselState, setCarouselState] = useState({
    totalAwards,
    index: totalAwards,
  });

  const activeIndex =
    carouselState.totalAwards === totalAwards
      ? carouselState.index
      : totalAwards;

  const [trackOffset, setTrackOffset] = useState(0);
  const [transitionEnabled, setTransitionEnabled] = useState(true);

  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const isJumping = useRef(false);

  const updatePosition = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;

    if (!viewport || !track || totalAwards === 0) return;

    const activeCard = track.children[activeIndex] as
      | HTMLElement
      | undefined;

    if (!activeCard) return;

    const cardCenter =
      activeCard.offsetLeft + activeCard.offsetWidth / 2;

    setTrackOffset(viewport.clientWidth / 2 - cardCenter);
  }, [activeIndex, totalAwards]);

  useLayoutEffect(() => {
    updatePosition();

    const viewport = viewportRef.current;
    if (!viewport) return;

    const observer = new ResizeObserver(updatePosition);
    observer.observe(viewport);

    return () => observer.disconnect();
  }, [updatePosition]);

  const setActiveIndex = useCallback(
    (nextIndex: number | ((current: number) => number)) => {
      setCarouselState((currentState) => {
        const currentIndex =
          currentState.totalAwards === totalAwards
            ? currentState.index
            : totalAwards;

        return {
          totalAwards,
          index:
            typeof nextIndex === "function"
              ? nextIndex(currentIndex)
              : nextIndex,
        };
      });
    },
    [totalAwards]
  );

  const moveNext = useCallback(() => {
    if (isJumping.current || totalAwards < 2) return;

    setActiveIndex((current) => current + 1);
  }, [setActiveIndex, totalAwards]);

  const movePrevious = useCallback(() => {
    if (isJumping.current || totalAwards < 2) return;

    setActiveIndex((current) => current - 1);
  }, [setActiveIndex, totalAwards]);

  const handleCardClick = useCallback(
    (index: number) => {
      if (isJumping.current || totalAwards === 0) return;

      const originalIndex =
        ((index % totalAwards) + totalAwards) % totalAwards;

      setActiveIndex(totalAwards + originalIndex);
    },
    [setActiveIndex, totalAwards]
  );

  const handleAnimationComplete = () => {
    if (isJumping.current || totalAwards < 2) return;

    if (activeIndex >= totalAwards * 2) {
      isJumping.current = true;
      setTransitionEnabled(false);
      setActiveIndex(totalAwards);
    } else if (activeIndex < totalAwards) {
      isJumping.current = true;
      setTransitionEnabled(false);
      setActiveIndex(totalAwards * 2 - 1);
    }
  };

  useLayoutEffect(() => {
    if (!isJumping.current) return;

    updatePosition();

    const frame = requestAnimationFrame(() => {
      setTransitionEnabled(true);
      isJumping.current = false;
    });

    return () => cancelAnimationFrame(frame);
  }, [activeIndex, updatePosition]);

  useEffect(() => {
    if (totalAwards < 2) return;

    const timeout = window.setTimeout(
      moveNext,
      AUTO_PLAY_DELAY
    );

    return () => window.clearTimeout(timeout);
  }, [activeIndex, moveNext, totalAwards]);

  if (!content.isActive || totalAwards === 0) return null;

  return (
    <section
      id="awards"
      aria-label="Awards and recognitions"
      className="relative flex min-h-[100svh] w-full max-w-[100vw] overflow-hidden bg-[#050509] font-sans text-white"
    >
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:80px_80px]" />

        <div className="absolute -left-[14%] top-[15%] h-[480px] w-[480px] rounded-full bg-[#0976b2]/10 blur-[150px]" />

        <div className="absolute -bottom-[18%] -right-[10%] h-[450px] w-[450px] rounded-full bg-[#0976b2]/10 blur-[150px]" />

        <div className="absolute -bottom-[7%] -left-[2%] select-none whitespace-nowrap text-[25vw] font-black uppercase leading-none tracking-[-0.12em] text-white/[0.018]">
          AWARDS
        </div>
      </div>

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1900px] flex-col px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
        <div className="grid grid-cols-1 gap-7 py-5 sm:py-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.65fr)] lg:items-end lg:gap-16">
          <div className="overflow-hidden">
            <motion.h2
              initial={{ opacity: 0, y: 100 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.9,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="wtt-display-title max-w-[800px] uppercase"
            >
              {content.headingLine1}
              <br />
              <span className="text-white/45">
                {content.headingLine2}
              </span>
            </motion.h2>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="border-l border-[#0976b2]/40 pl-5 sm:pl-7"
          >
            <p className="text-lg font-medium leading-8 text-white/90 sm:text-xl">
              {content.lead}
            </p>

            <p className="mt-4 max-w-[540px] text-sm leading-7 text-white/55 sm:text-[15px] lg:text-base">
              {content.description}
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="relative flex flex-1 items-center justify-center pb-5"
        >
          <button
            type="button"
            onClick={movePrevious}
            disabled={totalAwards < 2}
            aria-label="Previous award"
            className="absolute left-0 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#050509] text-white transition-all duration-300 hover:scale-110 hover:border-[#0976b2] hover:bg-[#0976b2] disabled:cursor-default disabled:opacity-40 sm:left-2"
          >
            <ArrowLeft size={19} />
          </button>

          <div
            ref={viewportRef}
            className="relative w-full overflow-hidden py-16"
          >
            <motion.div
              ref={trackRef}
              initial={false}
              animate={{ x: trackOffset }}
              onAnimationComplete={handleAnimationComplete}
              transition={{
                duration: transitionEnabled ? SLIDE_DURATION : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative flex w-max items-center gap-4 sm:gap-6 lg:gap-8"
            >
              {carouselAwards.map((award, index) => (
                <AwardCard
                  key={`${award.id}-${index}`}
                  award={award}
                  active={index === activeIndex}
                  onClick={() => handleCardClick(index)}
                />
              ))}
            </motion.div>
          </div>

          <button
            type="button"
            onClick={moveNext}
            disabled={totalAwards < 2}
            aria-label="Next award"
            className="absolute right-0 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#0976b2] bg-[#0976b2] text-white transition-all duration-300 hover:scale-110 hover:bg-[#08699d] disabled:cursor-default disabled:opacity-40 sm:right-2"
          >
            <ArrowRight size={19} />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
