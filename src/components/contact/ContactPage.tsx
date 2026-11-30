
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import { motion } from "framer-motion";

import {
  Check,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
} from "lucide-react";

import OfficeMap, { type Office } from "./OfficeMap";
import WttHero from "../../components/common/WttHero";

/* -----------------------------------------
   ANIMATION
----------------------------------------- */

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 25,
  },
  visible: {
    opacity: 1,
    y: 0,
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

/* -----------------------------------------
   TYPES
----------------------------------------- */

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

type ContactPageData = {
  hero?: Record<string, unknown>;
  connect?: Record<string, unknown>;
  outlook?: Record<string, unknown>;
  seo?: Record<string, unknown>;
  isPublished?: boolean;
};

type OfficeApiData = Record<string, unknown>;

/* -----------------------------------------
   CITY ORDER
----------------------------------------- */

const cityOrder = [
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Chennai",
  "Hyderabad",
  "Kolkata",
];

/* -----------------------------------------
   FALLBACK CONTENT
----------------------------------------- */

const fallbackContent = {
  hero: {
    eyebrow: "CONTACT WTT GROUP",
    headingLine1: "LET'S",
    headingLine2: "TALK",
    headingLine3: "BUSINESS.",
    description:
      "Have a project in mind? Let's create something meaningful together.",
    footerText: "GOOD CONVERSATIONS START HERE.",
    mapLabel: "WTT NETWORK",
    mapDescription: "We are closer than you think.",
    scrollTarget: "contact-form",
  },

  connect: {
    eyebrow: "01 / LET'S CONNECT",
    headingLine1: "LET'S",
    headingLine2: "CONNECT.",
    description:
      "Whether you have a question, a project, or simply want to explore possibilities, we'd love to hear from you.",
    networkLabel: "OUR NETWORK",
    networkTitle: "A connected world.",
    networkDescription: "6 offices across India",
    emailLabel: "WRITE TO US",
    email: "hello@wttgroup.in",
    emailDescription: "Let's get talking.",
    formEyebrow: "START A CONVERSATION",
    formHeading: "TELL US WHAT'S ON YOUR MIND.",
    formDescription:
      "Share a few details and our team will get back to you.",
    submitButtonText: "SEND ENQUIRY",
    successMessage: "Thank you for contacting WTT Group!",

    // These form labels and placeholders are currently
    // frontend defaults; they are not in the MongoDB schema.
    nameLabel: "Your name",
    mobileLabel: "Mobile number",
    messageLabel: "Tell us about it",
    namePlaceholder: "Enter your name",
    mobilePlaceholder: "+91 98765 43210",
    messagePlaceholder: "What are we creating together?",
  },

  outlook: {
    headingLine1: "SIX OFFICES.",
    headingLine2: "ONE OUTLOOK.",
    description:
      "North or South, East or West, our teams work across culture, creativity, technology and experiences. One Network. Six Offices. Countless Possibilities.",
    footerText: "ONE NETWORK. SIX OFFICES. ENDLESS POSSIBILITIES.",
  },
};

/* -----------------------------------------
   READ TEXT SAFELY
----------------------------------------- */

function readText(
  source: Record<string, unknown> | undefined,
  keys: string[],
  fallback: string
): string {
  if (!source) return fallback;

  for (const key of keys) {
    const value = source[key];

    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return fallback;
}

/* -----------------------------------------
   READ BOOLEAN SAFELY
----------------------------------------- */

function readBoolean(
  source: Record<string, unknown> | undefined,
  key: string,
  fallback = true
): boolean {
  if (!source || typeof source[key] !== "boolean") {
    return fallback;
  }

  return source[key] as boolean;
}

/* -----------------------------------------
   NORMALIZE OFFICE DATA
----------------------------------------- */

function normalizeOffice(
  raw: OfficeApiData
): Office | null {
  const city = String(raw.city ?? "").trim();
  const address = String(raw.address ?? "").trim();

  const latitude = Number(raw.latitude ?? raw.lat);
  const longitude = Number(
    raw.longitude ?? raw.lng ?? raw.long
  );

  if (!city || !address) {
    return null;
  }

  const hasCoordinates =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  return {
    id: String(raw._id ?? raw.id ?? city),
    wtt: String(raw.wtt ?? "WTT"),
    city,
    country: String(raw.country ?? "India"),
    address,
    lat: hasCoordinates ? latitude : null,
    lng: hasCoordinates ? longitude : null,
    phone: raw.phone ? String(raw.phone) : undefined,
    email: raw.email ? String(raw.email) : undefined,
    mapUrl: raw.mapUrl ? String(raw.mapUrl) : undefined,
  };
}

/* -----------------------------------------
   SAFE API RESPONSE PARSER
----------------------------------------- */

async function readApiResponse<T>(
  response: Response
): Promise<ApiResponse<T>> {
  const text = await response.text();

  let result: ApiResponse<T>;

  try {
    result = JSON.parse(text);
  } catch {
    throw new Error(
      `Invalid server response. HTTP ${response.status}.`
    );
  }

  return result;
}

/* -----------------------------------------
   MAIN CONTACT PAGE
----------------------------------------- */

export default function ContactPage() {
  const [pageContent, setPageContent] =
    useState<ContactPageData | null>(null);

  const [offices, setOffices] = useState<Office[]>([]);
  const [activeOffice, setActiveOffice] =
    useState<Office | null>(null);

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [isUnpublished, setIsUnpublished] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");

  /* -----------------------------------------
     SECTION DATA
  ----------------------------------------- */

  const hero = pageContent?.hero;
  const connect = pageContent?.connect;
  const outlook = pageContent?.outlook;

  /* -----------------------------------------
     ORDER OFFICES
  ----------------------------------------- */

  const orderedOffices = useMemo(() => {
    return [...offices].sort((a, b) => {
      const aIndex = cityOrder.indexOf(a.city);
      const bIndex = cityOrder.indexOf(b.city);

      if (aIndex === -1 && bIndex === -1) {
        return a.city.localeCompare(b.city);
      }

      if (aIndex === -1) return 1;
      if (bIndex === -1) return -1;

      return aIndex - bIndex;
    });
  }, [offices]);

  /* -----------------------------------------
     LOAD CONTACT PAGE AND OFFICES
  ----------------------------------------- */

  const loadContactPage = useCallback(async () => {
    setLoading(true);
    setPageError("");
    setIsUnpublished(false);

    try {
      const [pageResponse, officesResponse] =
        await Promise.all([
          fetch("/api/contact-page", {
            method: "GET",
            cache: "no-store",
          }),

          fetch("/api/offices", {
            method: "GET",
            cache: "no-store",
          }),
        ]);

      /* -------------------------------------
         CONTACT PAGE RESPONSE
      ------------------------------------- */

      const pageResult =
        await readApiResponse<ContactPageData>(pageResponse);

      if (
        pageResponse.ok &&
        pageResult.success &&
        pageResult.data
      ) {
        setPageContent(pageResult.data);
      } else {
        setPageContent(null);

        if (pageResponse.status === 404) {
          // The API returns 404 when the page is unpublished.
          setIsUnpublished(true);
        } else {
          setPageError(
            pageResult.message ||
              "Unable to load Contact Page content."
          );
        }
      }

      /* -------------------------------------
         OFFICES RESPONSE
      ------------------------------------- */

      try {
        const officesResult =
          await readApiResponse<OfficeApiData[]>(
            officesResponse
          );

        if (
          officesResponse.ok &&
          officesResult.success
        ) {
          const normalized = (officesResult.data ?? [])
            .map(normalizeOffice)
            .filter(
              (office): office is Office => office !== null
            );

          setOffices(normalized);

          setActiveOffice((current) => {
            if (!current) {
              return normalized[0] ?? null;
            }

            return (
              normalized.find(
                (office) => office.id === current.id
              ) ??
              normalized[0] ??
              null
            );
          });
        } else {
          setOffices([]);
          setActiveOffice(null);

          setPageError(
            (current) =>
              current ||
              officesResult.message ||
              "Unable to load office locations."
          );
        }
      } catch (error) {
        console.error("OFFICES API ERROR:", error);

        setOffices([]);
        setActiveOffice(null);

        setPageError(
          (current) =>
            current || "Unable to load office locations."
        );
      }
    } catch (error) {
      console.error("CONTACT PAGE LOADING ERROR:", error);

      setPageError(
        error instanceof Error
          ? error.message
          : "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  /* -----------------------------------------
     INITIAL LOAD
  ----------------------------------------- */

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- This effect intentionally syncs fetched or updated server data.
    void loadContactPage();
  }, [loadContactPage]);

  /* -----------------------------------------
     CONTACT FORM SUBMISSION
  ----------------------------------------- */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submitting) return;

    const formElement = event.currentTarget;

    setSubmitting(true);
    setSubmitted(false);
    setFormError("");

    const formData = new FormData(formElement);

    const payload = {
      name: String(formData.get("name") ?? "").trim(),
      mobile: String(formData.get("mobile") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      message: String(formData.get("message") ?? "").trim(),
      website: String(formData.get("website") ?? ""),
    };

    try {
      const response = await fetch(
        "/api/contact-enquiries",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result =
        await readApiResponse<{ id?: string }>(response);

      if (!response.ok || result.success !== true) {
        throw new Error(
          result.message ||
            `Unable to submit your enquiry. HTTP ${response.status}.`
        );
      }

      formElement.reset();
      setSubmitted(true);
    } catch (error) {
      console.error(
        "CONTACT FORM SUBMISSION ERROR:",
        error
      );

      setFormError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* -----------------------------------------
     HERO CONTENT MAPPING
  ----------------------------------------- */

  const heroEyebrow = readText(
    hero,
    ["eyebrow"],
    fallbackContent.hero.eyebrow
  );

  const heroDescription = readText(
    hero,
    ["description"],
    fallbackContent.hero.description
  );

  const heroLine1 = readText(
    hero,
    ["headingLine1"],
    fallbackContent.hero.headingLine1
  );

  const heroLine2 = readText(
    hero,
    ["headingLine2"],
    fallbackContent.hero.headingLine2
  );

  // Correct database field: headingLine3
  const heroLine3 = readText(
    hero,
    ["headingLine3"],
    fallbackContent.hero.headingLine3
  );

  const heroFooter = readText(
    hero,
    ["footerText"],
    fallbackContent.hero.footerText
  );

  const heroMapLabel = readText(
    hero,
    ["mapLabel"],
    fallbackContent.hero.mapLabel
  );

  const heroMapDescription = readText(
    hero,
    ["mapDescription"],
    fallbackContent.hero.mapDescription
  );

  const heroScrollTarget = readText(
    hero,
    ["scrollTarget"],
    fallbackContent.hero.scrollTarget
  );

  /* -----------------------------------------
     CONNECT CONTENT MAPPING
  ----------------------------------------- */

  const connectEyebrow = readText(
    connect,
    ["eyebrow"],
    fallbackContent.connect.eyebrow
  );

  const connectHeadingLine1 = readText(
    connect,
    ["headingLine1"],
    fallbackContent.connect.headingLine1
  );

  const connectHeadingLine2 = readText(
    connect,
    ["headingLine2"],
    fallbackContent.connect.headingLine2
  );

  const connectDescription = readText(
    connect,
    ["description"],
    fallbackContent.connect.description
  );

  const networkLabel = readText(
    connect,
    ["networkLabel"],
    fallbackContent.connect.networkLabel
  );

  const networkTitle = readText(
    connect,
    ["networkTitle"],
    fallbackContent.connect.networkTitle
  );

  const networkDescription = readText(
    connect,
    ["networkDescription"],
    `${orderedOffices.length || 6} offices across India`
  );

  const connectEmailLabel = readText(
    connect,
    ["emailLabel"],
    fallbackContent.connect.emailLabel
  );

  const connectEmail = readText(
    connect,
    ["email"],
    fallbackContent.connect.email
  );

  const connectEmailDescription = readText(
    connect,
    ["emailDescription"],
    fallbackContent.connect.emailDescription
  );

  const formEyebrow = readText(
    connect,
    ["formEyebrow"],
    fallbackContent.connect.formEyebrow
  );

  // Correct database field: formHeading
  const formHeading = readText(
    connect,
    ["formHeading"],
    fallbackContent.connect.formHeading
  );

  // Correct database field: formDescription
  const formDescription = readText(
    connect,
    ["formDescription"],
    fallbackContent.connect.formDescription
  );

  // Correct database field: submitButtonText
  const submitButtonText = readText(
    connect,
    ["submitButtonText"],
    fallbackContent.connect.submitButtonText
  );

  const successMessage = readText(
    connect,
    ["successMessage"],
    fallbackContent.connect.successMessage
  );

  /* -----------------------------------------
     FORM LABELS AND PLACEHOLDERS
  ----------------------------------------- */

  const nameLabel = readText(
    connect,
    ["nameLabel"],
    fallbackContent.connect.nameLabel
  );

  const mobileLabel = readText(
    connect,
    ["mobileLabel"],
    fallbackContent.connect.mobileLabel
  );

  const messageLabel = readText(
    connect,
    ["messageLabel"],
    fallbackContent.connect.messageLabel
  );

  const namePlaceholder = readText(
    connect,
    ["namePlaceholder"],
    fallbackContent.connect.namePlaceholder
  );

  const mobilePlaceholder = readText(
    connect,
    ["mobilePlaceholder"],
    fallbackContent.connect.mobilePlaceholder
  );

  const messagePlaceholder = readText(
    connect,
    ["messagePlaceholder"],
    fallbackContent.connect.messagePlaceholder
  );

  /* -----------------------------------------
     OUTLOOK CONTENT MAPPING
  ----------------------------------------- */

  // Correct database fields: headingLine1 / headingLine2
  const outlookHeadingLine1 = readText(
    outlook,
    ["headingLine1"],
    fallbackContent.outlook.headingLine1
  );

  const outlookHeadingLine2 = readText(
    outlook,
    ["headingLine2"],
    fallbackContent.outlook.headingLine2
  );

  const outlookDescription = readText(
    outlook,
    ["description"],
    fallbackContent.outlook.description
  );

  const outlookFooter = readText(
    outlook,
    ["footerText"],
    fallbackContent.outlook.footerText
  );

  /* -----------------------------------------
     SECTION VISIBILITY
  ----------------------------------------- */

  const heroIsActive = readBoolean(hero, "isActive");
  const connectIsActive = readBoolean(connect, "isActive");
  const outlookIsActive = readBoolean(outlook, "isActive");

  /* -----------------------------------------
     LOADING SCREEN
  ----------------------------------------- */

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#050509] text-white">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#007aff]" />

          <p className="mt-4 text-xs uppercase tracking-[0.2em] text-white/50">
            Loading WTT Contact
          </p>
        </div>
      </main>
    );
  }

  /* -----------------------------------------
     UNPUBLISHED PAGE
  ----------------------------------------- */

  if (isUnpublished) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#050509] px-5 text-white">
        <div className="max-w-lg text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#007aff]">
            WTT GROUP
          </p>

          <h1 className="mt-5 text-3xl font-bold">
            Contact page unavailable
          </h1>

          <p className="mt-3 text-sm leading-6 text-white/55">
            This page is currently unpublished. Please check back later.
          </p>
        </div>
      </main>
    );
  }

  /* -----------------------------------------
     MAIN PAGE
  ----------------------------------------- */

  return (
    <main>
      {pageError && (
        <div className="bg-[#050509] px-5 py-2 text-center text-xs text-white/60">
          {pageError}
        </div>
      )}

      {/* -------------------------------------
          SECTION 01 — CONTACT HERO
      ------------------------------------- */}

      {heroIsActive && (
        <section
          id="contact-hero"
          className="relative h-[100svh] min-h-[650px] w-full snap-start snap-always"
        >
          <WttHero
            eyebrow={heroEyebrow}
            visualType="custom"
            scrollTarget={heroScrollTarget}
            footerText={heroFooter}
            description={<>{heroDescription}</>}
            heading={
              <>
                {heroLine1}
                <br />

                <span className="text-white">
                  {heroLine2}
                </span>

                <br />

                <span className="text-[#0976b2]">
                  {heroLine3}
                </span>
              </>
            }
            rightContent={
              <div className="relative mx-auto w-full max-w-[600px]">
                <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[115%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#0976b2]/10" />

                <div className="relative h-[clamp(240px,52vh,540px)] overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03] shadow-2xl">
                  <div className="pointer-events-none absolute left-4 top-4 z-20 sm:left-5 sm:top-5">
                    <div className="rounded-2xl border border-white/10 bg-[#050509]/80 px-3 py-3 backdrop-blur-xl sm:px-4">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-[#0976b2]">
                        {heroMapLabel}
                      </p>

                      <p className="mt-1 text-xs font-semibold text-white sm:text-sm">
                        {heroMapDescription}
                      </p>
                    </div>
                  </div>

                  <OfficeMap
                    offices={orderedOffices}
                    selectedOffice={activeOffice}
                    onSelectOffice={setActiveOffice}
                  />
                </div>
              </div>
            }
          />
        </section>
      )}

      {/* -------------------------------------
          SECTION 02 — LET'S CONNECT
      ------------------------------------- */}

      {connectIsActive && (
        <section
          id="contact-form"
          data-snap-section
          className="relative flex h-[100svh] min-h-[700px] w-full snap-start snap-always items-center overflow-y-auto bg-[#f2f2ee] px-5 py-8 text-[#050509] sm:px-8 lg:px-12"
        >
          <div className="mx-auto w-full max-w-[1400px]">
            <div className="grid items-center gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 xl:gap-24">

              {/* LEFT CONTENT */}

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{
                  once: true,
                  amount: 0.2,
                }}
                variants={stagger}
              >
                <motion.div variants={fadeUp}>
                  <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#0976b2]">
                    <span className="h-px w-10 bg-[#0976b2]" />
                    {connectEyebrow}
                  </p>

                  <h2 className="wtt-display-title max-w-[800px] text-[clamp(2.8rem,5.5vw,6rem)] leading-[0.95] uppercase">
                    {connectHeadingLine1}
                    <br />

                    <span className="text-[#0976b2]">
                      {connectHeadingLine2}
                    </span>
                  </h2>
                </motion.div>

                <motion.p
                  variants={fadeUp}
                  className="mt-5 max-w-md text-sm leading-6 text-black/55 sm:text-base sm:leading-7"
                >
                  {connectDescription}
                </motion.p>

                {/* CONTACT DETAILS */}

                <motion.div
                  variants={fadeUp}
                  className="mt-6 space-y-5 sm:mt-8"
                >
                  {/* NETWORK */}

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black text-white">
                      <MapPin size={16} />
                    </div>

                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-black/35">
                        {networkLabel}
                      </p>

                      <p className="mt-1 text-sm font-semibold">
                        {networkTitle}
                      </p>

                      <p className="mt-1 max-w-sm text-xs leading-5 text-black/45">
                        {networkDescription || orderedOffices.map((office) => office.city).join(" · ") ||
                          "Mumbai · Delhi · Bengaluru · Chennai · Hyderabad · Kolkata"}
                      </p>
                    </div>
                  </div>

                  {/* EMAIL */}

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0976b2] text-white">
                      <MessageCircle size={16} />
                    </div>

                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-black/35">
                        {connectEmailLabel}
                      </p>

                      <a
                        href={`mailto:${connectEmail}`}
                        className="mt-1 block text-sm font-semibold transition hover:text-[#0976b2]"
                      >
                        {connectEmail}
                      </a>

                      <p className="mt-1 text-xs text-black/45">
                        {connectEmailDescription}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              {/* CONTACT FORM */}

              <motion.div
                initial={{
                  opacity: 0,
                  y: 25,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                  amount: 0.2,
                }}
                transition={{
                  duration: 0.7,
                }}
              >
                <form
                  onSubmit={handleSubmit}
                  className="rounded-[1.5rem] border border-black/10 bg-white p-5 shadow-[0_25px_80px_rgba(0,0,0,.08)] sm:rounded-[2rem] sm:p-7 lg:p-9 xl:p-10"
                >
                  {/* FORM HEADER */}

                  <div className="mb-6 flex items-start justify-between gap-4 sm:mb-8">
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-[#0976b2]">
                        {formEyebrow}
                      </p>

                      <h3 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
                        {formHeading}
                      </h3>
                    </div>

                    <div className="hidden h-10 w-10 items-center justify-center rounded-full bg-[#0976b2]/10 text-[#0976b2] sm:flex">
                      <Sparkles size={17} />
                    </div>
                  </div>

                  {/* FORM FIELDS */}

                  <div className="space-y-5 sm:space-y-6">
                    {/* NAME */}

                    <div>
                      <label
                        htmlFor="name"
                        className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.2em] text-black/40"
                      >
                        {nameLabel}
                      </label>

                      <input
                        id="name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        minLength={2}
                        maxLength={100}
                        placeholder={namePlaceholder}
                        className="w-full border-b border-black/15 bg-transparent px-0 py-2.5 text-sm outline-none transition placeholder:text-black/25 focus:border-[#0976b2]"
                      />
                    </div>

                    {/* MOBILE */}

                    <div>
                      <label
                        htmlFor="mobile"
                        className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.2em] text-black/40"
                      >
                        {mobileLabel}
                      </label>

                      <input
                        id="mobile"
                        name="mobile"
                        type="tel"
                        autoComplete="tel"
                        required
                        minLength={10}
                        maxLength={16}
                        pattern="[+0-9 ()-]{10,16}"
                        placeholder={mobilePlaceholder}
                        className="w-full border-b border-black/15 bg-transparent px-0 py-2.5 text-sm outline-none transition placeholder:text-black/25 focus:border-[#0976b2]"
                      />
                    </div>

                    {/* EMAIL ADDRESS */}

                    <div>
                      <label
                        htmlFor="enquiry-email"
                        className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.2em] text-black/40"
                      >
                        Email address (optional)
                      </label>

                      <input
                        id="enquiry-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        maxLength={150}
                        placeholder="you@example.com"
                        className="w-full border-b border-black/15 bg-transparent px-0 py-2.5 text-sm outline-none transition placeholder:text-black/25 focus:border-[#0976b2]"
                      />
                    </div>

                    {/* MESSAGE */}

                    <div>
                      <label
                        htmlFor="message"
                        className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.2em] text-black/40"
                      >
                        {messageLabel}
                      </label>

                      <textarea
                        id="message"
                        name="message"
                        required
                        minLength={10}
                        maxLength={3000}
                        rows={3}
                        placeholder={messagePlaceholder}
                        className="w-full resize-none border-b border-black/15 bg-transparent px-0 py-2.5 text-sm outline-none transition placeholder:text-black/25 focus:border-[#0976b2]"
                      />
                    </div>

                    {/* HONEYPOT */}

                    <div
                      aria-hidden="true"
                      className="absolute -left-[10000px] h-px w-px overflow-hidden"
                    >
                      <label htmlFor="website">
                        Leave this field empty
                      </label>

                      <input
                        id="website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </div>
                  </div>

                  {/* FORM ERROR */}

                  {formError && (
                    <p
                      role="alert"
                      className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"
                    >
                      {formError}
                    </p>
                  )}

                  {/* SUCCESS MESSAGE */}

                  {submitted && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4"
                    >
                      <p className="text-sm font-semibold text-green-800">
                        {successMessage}
                      </p>

                      <p className="mt-1 text-xs leading-5 text-green-700">
                        Your enquiry has been received successfully. Our
                        team will get back to you soon.
                      </p>
                    </div>
                  )}

                  {/* FORM FOOTER */}

                  <div className="mt-6 flex flex-col gap-4 sm:mt-7 sm:flex-row sm:items-center sm:justify-between">
                    <p className="max-w-xs text-[9px] leading-4 text-black/35">
                      {formDescription}
                    </p>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="group flex shrink-0 items-center justify-center gap-3 rounded-full bg-[#050509] px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-[#0976b2] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          Sending...

                          <span className="h-3 w-3 animate-spin rounded-full border border-white/30 border-t-white" />
                        </>
                      ) : submitted ? (
                        <>
                          Sent successfully
                          <Check size={15} />
                        </>
                      ) : (
                        <>
                          {submitButtonText}

                          <Send
                            size={14}
                            className="transition-transform group-hover:translate-x-1"
                          />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* -------------------------------------
          SECTION 03 — SIX OFFICES / ONE OUTLOOK
      ------------------------------------- */}

      {outlookIsActive && (
        <section
          id="offices"
          data-snap-section
          className="relative flex h-[100svh] min-h-[700px] w-full snap-start snap-always items-center overflow-y-auto bg-[#0976b2] px-5 py-8 text-white sm:px-8 lg:px-12"
        >
          {/* BACKGROUND DECORATION */}

          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full border border-white/10" />

            <div className="absolute -right-20 -top-20 h-[350px] w-[350px] rounded-full border border-white/10" />

            <div className="absolute bottom-0 left-0 h-[350px] w-[350px] rounded-full bg-white/[0.04] blur-[100px]" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[1400px]">
            {/* OUTLOOK HEADER */}

            <div className="mb-7 grid gap-4 lg:mb-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
              <motion.h2
                initial={{
                  opacity: 0,
                  y: 30,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                }}
                transition={{
                  duration: 0.8,
                }}
                className="wtt-display-title max-w-[900px] text-[clamp(2.5rem,5.5vw,6rem)] leading-[0.95] uppercase text-white"
              >
                {outlookHeadingLine1}

                <br />

                <span className="text-white/40">
                  {outlookHeadingLine2}
                </span>
              </motion.h2>

              <motion.div
                initial={{
                  opacity: 0,
                  x: 25,
                }}
                whileInView={{
                  opacity: 1,
                  x: 0,
                }}
                viewport={{
                  once: true,
                }}
                transition={{
                  duration: 0.7,
                }}
              >
                <p className="max-w-md text-xs leading-6 text-white/80 sm:text-sm sm:leading-7">
                  {outlookDescription}
                </p>

                <div className="mt-4 flex items-center gap-3">
                  <span className="h-px w-10 bg-white/60" />

                  <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white sm:text-[10px]">
                    DROP IN FOR A COFFEE
                  </span>
                </div>
              </motion.div>
            </div>

            {/* OFFICE GRID */}

            {orderedOffices.length === 0 ? (
              <div className="border border-white/25 p-8 text-center text-sm text-white/70">
                Office locations are currently unavailable.
              </div>
            ) : (
              <div className="grid grid-cols-2 border-l border-t border-white/25 lg:grid-cols-3">
                {orderedOffices.map((office, index) => {
                  const isActive =
                    activeOffice?.id === office.id;

                  return (
                    <motion.button
                      key={office.id}
                      type="button"
                      onClick={() => setActiveOffice(office)}
                      initial={{
                        opacity: 0,
                        y: 20,
                      }}
                      whileInView={{
                        opacity: 1,
                        y: 0,
                      }}
                      viewport={{
                        once: true,
                        amount: 0.15,
                      }}
                      transition={{
                        duration: 0.5,
                        delay: index * 0.05,
                      }}
                      aria-pressed={isActive}
                      className={`group relative flex min-h-[120px] flex-col justify-center border-b border-r border-white/25 p-4 text-left transition-all duration-300 hover:bg-[#050509] hover:shadow-2xl sm:min-h-[145px] sm:p-5 lg:p-6 ${
                        isActive
                          ? "bg-[#050509]/30"
                          : "bg-white/[0.035]"
                      }`}
                    >
                      <h3 className="text-xl font-semibold tracking-[-0.04em] sm:text-2xl lg:text-3xl">
                        {office.city}
                      </h3>

                      <p className="mt-2 text-[10px] leading-5 text-white/70 sm:text-xs sm:leading-6">
                        {office.address}
                      </p>

                      <div
                        className={`absolute bottom-0 left-0 h-1 w-full origin-left bg-white transition-transform duration-300 ${
                          isActive
                            ? "scale-x-100"
                            : "scale-x-0 group-hover:scale-x-100"
                        }`}
                      />
                    </motion.button>
                  );
                })}
              </div>
            )}

            {/* OUTLOOK FOOTER */}

            <div className="mt-5 flex flex-col justify-between gap-3 border-t border-white/25 pt-4 sm:flex-row sm:items-center">
              <p className="text-[9px] font-semibold uppercase tracking-[0.15em] sm:text-[10px] sm:tracking-[0.2em]">
                {outlookFooter}
              </p>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
