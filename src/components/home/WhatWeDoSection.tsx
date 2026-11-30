"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { WhatWeDoContent } from "../../types/home";



export default function WhatWeDoSection({ content }: { content: WhatWeDoContent }) {
  const reduceMotion = useReducedMotion();

  if (!content.isActive) return null;

  return (
    <section
      id="what-we-do"
      className="
        relative
        min-h-screen
        w-full
        overflow-hidden
        bg-[#050509]
        text-white
        lg:h-[100svh]
        lg:min-h-0
      "
    >
      {/* =====================================================
          BACKGROUND
      ====================================================== */}
      <div className="pointer-events-none absolute inset-0">
        {/* Grid */}
        <div
          className="
            absolute
            inset-0
            opacity-[0.045]
            [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)]
            [background-size:80px_80px]
          "
        />

        {!reduceMotion && (
          <motion.div
            animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-[15%] top-[5%] h-[550px] w-[550px] rounded-full bg-[#0976b2]/10 blur-[140px]"
          />
        )}

        {/* Left subtle glow */}
        <div
          className="
            absolute
            -left-[20%]
            bottom-[-20%]
            h-[400px]
            w-[400px]
            rounded-full
            bg-[#0976b2]/5
            blur-[120px]
          "
        />

        {/* Vertical borders */}
        <div className="absolute left-0 top-0 h-full w-px bg-white/[0.08]" />
        <div className="absolute right-0 top-0 h-full w-px bg-white/[0.08]" />
      </div>

      {/* =====================================================
          CONTENT
      ====================================================== */}
      <div
        className="
          relative
          z-10
          mx-auto
          flex
          w-full
          max-w-[1700px]
          flex-col
          justify-center
          px-5
          py-10
          sm:px-8
          md:px-10
          lg:h-full
          lg:min-h-0
          lg:px-12
          lg:py-5
          xl:px-16
        "
      >
        {/* =================================================
            TOP LABEL
        ================================================== */}
        {/* <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="
            mb-10
            flex
            items-center
            justify-between
            border-b
            border-white/10
            pb-2
          "
        >
          <div className="flex items-center gap-4">
            <span className="h-2 w-2 rounded-full bg-[#0976b2]" />

            <span
              className="
                text-[10px]
                font-medium
                uppercase
                tracking-[0.3em]
                text-white/60
                sm:text-[11px]
              "
            >
              What We Do
            </span>
          </div>

          <span
            className="
              hidden
              text-[10px]
              uppercase
              tracking-[0.25em]
              text-white/30
              sm:block
            "
          >
            {content.bottomText || "Planning · Buying · Innovation"}
          </span>
        </motion.div> */}

        {/* =================================================
            MAIN GRID
        ================================================== */}
        <div
          className="
            grid
            grid-cols-1
            items-center
            gap-10
            lg:min-h-0
            lg:grid-cols-[1.2fr_0.8fr]
            lg:gap-10
            xl:gap-14
          "
        >
          {/* =================================================
              LEFT CONTENT
          ================================================== */}
          <div className="relative min-w-0">
            <div className="overflow-hidden">
              <motion.h2
                initial={reduceMotion ? false : { opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.9,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="
                  max-w-[800px]
                  text-[clamp(3rem,5.2vw,6.5rem)]
                  font-semibold
                  leading-[0.84]
                  tracking-[-0.07em]
                "
              >
                {content.headlineLine1}
                <br />
                TO{" "}
                <span className="text-[#0976b2]">{content.headlineAccent}</span>
              </motion.h2>
            </div>

            <div className="mt-5 max-w-[700px]">
              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.25 }}
                className="
                  text-base font-medium leading-7 text-white/90 xl:text-lg
                "
              >
                {content.paragraphs[0]}
              </motion.p>
              {content.paragraphs.slice(1).join(" ") && <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.25 }}
                className="
                  mt-3
                  max-w-[700px]
                  text-sm
                  leading-7
                  text-white/55
                  xl:text-[15px]
                "
              >
                {content.paragraphs.slice(1).join(" ")}
              </motion.p>}
            </div>

            {/* Service cards */}
            <div
              className="
                mt-6
                grid
                grid-cols-1
                border-l
                border-t
                border-white/10
                sm:grid-cols-2
                lg:grid-cols-3
              "
            >
              {content.services.map((service, index) => (
                <motion.div
                  key={service.number}
                  initial={reduceMotion ? false : { opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.05,
                  }}
                  className="group relative flex min-h-[155px] flex-col border-b border-r border-white/10 bg-transparent p-4 transition-colors duration-300 ease-out hover:bg-[#0976b2] focus-within:bg-[#0976b2] xl:min-h-[165px] xl:p-5"
                >
                  <div className="flex items-start justify-between gap-5">
                    <span
                      className="
                        text-[10px]
                        font-medium
                        tracking-[0.2em]
                        text-[#0976b2]
                      "
                    >
                      {service.number}
                    </span>

                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.4}
                      className="
                        text-white/25
                        transition-all
                        duration-500
                        group-hover:-translate-y-1
                        group-hover:translate-x-1
                        group-hover:text-[#0976b2]
                      "
                    />
                  </div>

                  <h3
                    className="
                      mt-5 text-[15px] font-medium
                      tracking-[-0.03em]
                      text-white
                      transition-colors duration-300
                      group-hover:text-white
                      xl:text-base
                    "
                  >
                    {service.title}
                  </h3>

                  <p
                    className="
                      mt-2 text-[12px] leading-[1.65]
                      text-white/50
                      transition-colors duration-300
                      group-hover:text-white/90
                      xl:text-[13px]
                    "
                  >
                    {service.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* =================================================
              RIGHT IMAGE
          ================================================== */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: 35 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{
              duration: 0.8,
            }}
            className="
              relative
              mx-auto
              w-full
              max-w-[650px]
              lg:mx-0
              lg:min-w-0
            "
          >
            {/* Blue frame */}
            <div
              className="
                pointer-events-none
                absolute
                -bottom-4
                -right-4
                h-full
                w-full
                border
                border-[#0976b2]/40
              "
            />

            {/* Image */}
            <div
              className="
                group
                relative
                aspect-[1/1.05]
                w-full
                overflow-hidden
                bg-[#0b0b10]
                sm:aspect-[1.2/1]
                lg:aspect-[0.82/1]
                lg:max-h-[calc(100svh-100px)]
              "
            >
              <Image
                src={content.image || "/images/services/service-01.jpeg"}
                alt={content.imageTitle || "Out Of Home advertising campaign"}
                fill
                priority
                sizes="
                  (max-width: 768px) 100vw,
                  (max-width: 1280px) 42vw,
                  36vw
                "
                className="
                  object-cover
                  grayscale
                  transition-transform
                  duration-[1400ms]
                  ease-out
                  group-hover:scale-105
                  group-hover:grayscale-0
                "
              />

              {/* Dark overlay */}
              <div
                className="
                  absolute
                  inset-0
                  bg-gradient-to-t
                  from-black
                  via-black/15
                  to-transparent
                  opacity-80
                "
              />

              {/* Blue tint */}
              <div
                className="
                  absolute
                  inset-0
                  bg-[#0976b2]/10
                  mix-blend-screen
                  transition-opacity
                  duration-700
                  group-hover:opacity-0
                "
              />

              {/* Image label */}
              <div
                className="
                  absolute
                  left-5
                  top-5
                  flex
                  items-center
                  gap-3
                  sm:left-7
                  sm:top-7
                "
              >
                <span className="h-2 w-2 rounded-full bg-[#0976b2]" />

                <span
                  className="
                    text-[9px]
                    uppercase
                    tracking-[0.25em]
                    text-white/70
                  "
                >
                  {content.imageEyebrow || "WTT / PROMISE"}
                </span>
              </div>

              {/* Bottom image content */}
              <div
                className="
                  absolute
                  bottom-5
                  left-5
                  right-5
                  flex
                  items-end
                  justify-between
                  gap-5
                  sm:bottom-7
                  sm:left-7
                  sm:right-7
                "
              >
                <div>
                  <div
                    className="
                      mb-2
                      text-[9px]
                      uppercase
                      tracking-[0.25em]
                      text-white/40
                    "
                  >
                    {content.imageCaption || "Media on the move"}
                  </div>

                  <div
                    className="
                      max-w-[300px]
                      text-2xl
                      font-medium
                      leading-[0.95]
                      tracking-[-0.04em]
                      sm:text-3xl
                    "
                  >
                    {content.imageTitle || "Visible."}
                    <span className="text-[#0976b2]"> {content.imageAccent || "Relevant."}</span>
                    <br />
                    {content.imageBottomLine || "Impactful."}
                  </div>
                </div>

                <motion.div
                  whileHover={{ rotate: 45 }}
                  className="
                    flex
                    h-12
                    w-12
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-[#0976b2]
                    sm:h-14
                    sm:w-14
                  "
                >
                  <ArrowUpRight size={20} strokeWidth={1.5} />
                </motion.div>
              </div>
            </div>

            {/* Corner detail */}
            <div
              className="
                pointer-events-none
                absolute
                -left-4
                top-8
                h-10
                w-10
                border-l
                border-t
                border-[#0976b2]
              "
            />
          </motion.div>
        </div>

        {/* =================================================
            BOTTOM META
        ================================================== */}
        {/* The reference layout closes after the service grid and image. */}
      </div>
    </section>
  );
}
