
"use client";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";

import { ArrowUpRight } from "lucide-react";

import { useEffect } from "react";
import type { WhyWttContent } from "../../types/home";



export default function WhyWttSection({ content }: { content: WhyWttContent }) {
  const reduceMotion = useReducedMotion();

  // Mouse movement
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

  // Background mouse interaction
  useEffect(() => {
    if (reduceMotion) return;

    const handleMouseMove = (event: MouseEvent) => {
      mouseX.set(event.clientX - window.innerWidth / 2);
      mouseY.set(event.clientY - window.innerHeight / 2);
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [mouseX, mouseY, reduceMotion]);

  if (!content.isActive) return null;

  return (
    <section
      id="why-wtt"
      className="
        relative
        flex
        min-h-screen
        w-full
        max-w-[100vw]
        items-center
        overflow-hidden
        text-white
        font-sans
        lg:h-[100svh]
        lg:min-h-0
      "
      style={{ backgroundColor: "#07558a" }}
    >
      {/* BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        {/* Grid */}
        <div
          className="
            absolute
            inset-0
            opacity-[0.055]
            [background-image:linear-gradient(rgba(255,255,255,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.7)_1px,transparent_1px)]
            [background-size:80px_80px]
          "
        />

        {/* Animated circles */}
        <motion.div
          style={{ x: reduceMotion ? 0 : orbX, y: reduceMotion ? 0 : orbY }}
          className="
            absolute
            left-1/2
            top-1/2
            h-[70vw]
            w-[70vw]
            max-h-[1100px]
            max-w-[1100px]
            -translate-x-1/2
            -translate-y-1/2
            rounded-full
            border
            border-white/[0.08]
          "
        />

        <motion.div
          style={{ x: reduceMotion ? 0 : orbX, y: reduceMotion ? 0 : orbY }}
          className="
            absolute
            left-1/2
            top-1/2
            h-[45vw]
            w-[45vw]
            max-h-[700px]
            max-w-[700px]
            -translate-x-1/2
            -translate-y-1/2
            rounded-full
            border
            border-white/[0.1]
          "
        />

        {/* Glow */}
        <motion.div
          animate={reduceMotion ? {} : {
            scale: [1, 1.12, 1],
            opacity: [0.12, 0.24, 0.12],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="
            absolute
            left-1/2
            top-1/2
            h-[450px]
            w-[450px]
            -translate-x-1/2
            -translate-y-1/2
            rounded-full
            bg-white/15
            blur-[130px]
          "
        />

        {/* Noise texture */}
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

        {/* Borders */}
        <div className="absolute left-0 top-0 h-full w-px bg-white/10" />
        <div className="absolute right-0 top-0 h-full w-px bg-white/10" />
      </div>

      {/* MAIN CONTAINER */}
      <div
        className="
          relative
          z-10
          mx-auto
          flex
          w-full
          max-w-[1700px]
          flex-col
          px-5
          py-7
          sm:px-8
          md:px-10
          lg:h-full
          lg:min-h-0
          lg:justify-center
          lg:px-14
          lg:py-5
          xl:px-16
        "
      >
        {/* MAIN CONTENT */}
        <div className="flex-1 w-full min-w-0 py-4 lg:flex lg:min-h-0 lg:flex-col lg:justify-center lg:py-2">

          {/* TOP CONTENT */}
          <div
            className="
              grid
              items-start
              gap-10
              lg:gap-12
              xl:gap-20
            "
            data-why-intro-grid
          >
            {/* LEFT TITLE */}
            <div className="relative min-w-0">
              <div className="overflow-hidden">
                <motion.h2
                  initial={reduceMotion ? false : { opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.9,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="
                    wtt-display-title
                    max-w-[900px]
                  "
                >
                  {content.headingLine1}
                  <br />
                  {content.headingLine2}
                  <br />
                  <span className="text-white/55">{content.headingAccent}</span>
                </motion.h2>
              </div>
            </div>

            {/* RIGHT CONTENT */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.8,
                delay: 0.15,
              }}
              className="
                min-w-0
                border-l
                border-white/20
                pl-6
                sm:pl-8
                lg:mt-6
              "
            >
              <p
                className="
                  text-xl
                  font-medium
                  leading-8
                  text-white/90
                  sm:text-2xl
                  sm:leading-9
                "
              >
                {content.lead}
              </p>

              <p
                className="
                  mt-6
                  max-w-[620px]
                  text-sm
                  font-normal
                  leading-7
                  text-white/65
                  sm:text-[15px]
                  lg:text-base
                "
              >
                {content.description}
              </p>
            </motion.div>
          </div>

          {/* FIVE PRINCIPLES GRID */}
          <div
            className="
              mt-7
              grid
              grid-cols-1
              border-l
              border-t
              border-white/20
              sm:grid-cols-2
            "
            data-why-principles-grid
          >
            {content.philosophyItems.map((service, index) => (
              <motion.article
                key={service.number}
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.06,
                }}
                className="
                  group
                  relative
                  flex
                  min-w-0
                  min-h-[310px]
                  flex-col
                  border-b
                  border-r
                  border-white/20
                  bg-transparent
                  p-5
                  transition-colors duration-300 ease-in-out
                  hover:bg-[#050509]
                  focus-within:bg-[#050509]
                  sm:p-6
                "
              >
                {/* Card number */}
                <div className="flex items-start justify-between gap-4">
                  <span
                    className="
                      text-[10px]
                      font-medium
                      tracking-[0.2em]
                      text-white/50
                    "
                  >
                    {service.number}
                  </span>

                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.4}
                    className="
                      text-white/35
                      transition-colors duration-300
                      group-hover:text-white
                    "
                  />
                </div>

                {/* Card heading */}
                <h3
                  className="
                    mt-7
                    text-xl
                    font-semibold
                    leading-[1.05]
                    tracking-[-0.04em]
                    text-white
                    sm:text-[1.35rem]
                  "
                >
                  {service.title}
                </h3>

                {/* Lead */}
                <p
                  className="
                    mt-6
                    text-sm
                    font-medium
                    leading-6
                    text-white/90
                    transition-colors duration-300
                    group-hover:text-white
                  "
                >
                  {service.lead}
                </p>

                {/* Description */}
                <p
                  className="
                    mt-5
                    text-[13px]
                    font-normal
                    leading-6
                    text-white/60
                    transition-colors duration-300
                    group-hover:text-white/75
                  "
                >
                  {service.description}
                </p>

                {/* Hover line */}
                <div
                  className="
                    absolute
                    bottom-0
                    left-0
                    h-[2px]
                    w-full
                    origin-left
                    scale-x-0
                    bg-white
                    transition-transform duration-300
                    group-hover:scale-x-100
                  "
                />
              </motion.article>
            ))}
          </div>
        </div>

        {/* BOTTOM */}
        {/* <div
          className="
            mt-3
            flex
            items-center
            justify-between
            border-t
            border-white/20
            pt-5
          "
        >
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-white/50">
              02
            </span>

            <div className="h-px w-10 bg-white/30 sm:w-12" />

            <span
              className="
                text-[9px]
                font-medium
                uppercase
                tracking-[0.25em]
                text-white/50
              "
            >
              Intelligence × Impact
            </span>
          </div>

          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
            }}
            className="
              hidden
              items-center
              gap-3
              text-[9px]
              font-medium
              uppercase
              tracking-[0.25em]
              text-white/50
              md:flex
            "
          >
            Scroll
            <ArrowDown size={13} />
          </motion.div>
        </div> */}
      </div>
    </section>
  );
}
