import type { HomeContent, HomeSectionKey } from "../../types/home";

export const DEFAULT_HOME_CONTENT: HomeContent = {
  hero: {
    eyebrow: "",
    headline: "",
    accentText: "",
    description: "",
    backgroundVideo: "/videos/wtt-showreel-desktop.mp4",
    mobileBackgroundVideo: "/videos/wtt-showreel-mobile.mp4",
    scrollText: "Scroll to explore",
    isActive: true,
  },
  "what-we-do": {
    headlineLine1: "FROM SPACE",
    headlineAccent: "IMPACT.",
    paragraphs: [
      "OOH is our medium. Making it work for brands is our business.",
      "From strategic planning, efficient buying to creative innovation and execution, we bring every part of OOH Advertising together to make brands more visible, more relevant and more impactful.",
    ],
    services: [
      { number: "01", title: "Strategic Media Planning", description: "The right audience. The right location. The right moment. We turn market intelligence and research into smarter OOH media strategies." },
      { number: "02", title: "Efficient Media Buying", description: "From high-impact landmarks to hyperlocal touchpoints, we identify and secure media that works harder for your brand and your budget." },
      { number: "03", title: "Creative Innovation", description: "We challenge conventional formats, rethink the use of space and transform ordinary media into extraordinary brand experiences." },
      { number: "04", title: "DOOH & Technology", description: "Bringing data, digital screens and intelligent planning together to make OOH Advertising more dynamic, responsive and measurable." },
      { number: "05", title: "Anywhere & Everywhere", description: "Six offices. A nationwide footprint. One consistent commitment to quality, transparency and precision at every touchpoint." },
      { number: "06", title: "Measurement & Metrics", description: "A greater focus into campaign delivery, backed by AI powered audience measurement solutions and structured analytics reporting." },
    ],
    image: "/images/services/service-01.jpeg",
    imageEyebrow: "WTT / OOH",
    imageCaption: "Media on the moves",
    imageTitle: "Visible.",
    imageAccent: "Relevant.",
    imageBottomLine: "Impactful.",
    bottomText: "Strategy · Buying · Innovation · Technology · Measurement",
    isActive: true,
  },
  "why-wtt": {
    headingLine1: "NOT JUST OUT",
    headingLine2: "OF THE BOX.",
    headingAccent: "MUCH BEYOND IT.",
    lead: "A smarter way to think. A bolder way to create. A better way to deliver.",
    description: "We believe OOH Advertising deserves more than conventional thinking. At WTT, research-backed intelligence, AI-driven planning, creative ingenuity and execution excellence come together to create OOH solutions that are relevant, impactful and accountable.",
    philosophyItems: [
      { id: "01", number: "01", title: "Intelligence Before Impressions", lead: "Research-led. Data-backed. Audience-first.", description: "We look beyond footfall and visibility. Research and market intelligence help us understand audience profiles, movement patterns, location relevance and media opportunities, enabling more informed planning decisions." },
      { id: "02", number: "02", title: "AI that Makes Planning Smarter", lead: "Less guesswork. More intelligence.", description: "We bring AI-driven planning into the OOH decision making process to help evaluate opportunities, interpret audience, and make location-based media choices more precise and purposeful." },
      { id: "03", number: "03", title: "Audience Measurement that Goes Beyond Reach", lead: "From where a brand appears, to who it has the opportunity to reach.", description: "Our AI-driven audience measurement solution helps assess audience exposure opportunities and provides a more informed view of campaign performance." },
      { id: "04", number: "04", title: "Creativity that Refuses to Be Ordinary", lead: "If the space is ordinary, we rethink the space.", description: "We look beyond standard formats to explore creative amplifications, unconventional media applications and innovative uses of the environment that give brands a more distinctive presence." },
      { id: "05", number: "05", title: "Execution that Means Business", lead: "The idea is only as good as its execution.", description: "We bring rigour, transparency and attention to detail to campaign delivery across markets, ensuring that what is planned is executed with the quality and accountability brands expect. Documenting and reporting every part of the agreed SOP." },
    ],
    isActive: true,
  },
  brands: {
    headingLine1: "Our Growing",
    headingLine2: "Circle Of",
    headingAccent: "Trust.",
    lead: "The brands which walked with us in our journey.",
    description: "Each partnership is a shared ambition and an opportunity to do things meaningful. We are proud to work alongside brands that trust us to take their stories out into the world.",
    totalLabel: "100+ Brands. 40+ Categories. One Commitment To Impact.",
    brands: [
      { id: "client-01", name: "Client One", logo: "/images/clients/client-01.png", isActive: true },
      { id: "client-02", name: "Client Two", logo: "/images/clients/client-02.png", isActive: true },
      { id: "client-03", name: "Client Three", logo: "/images/clients/client-03.png", isActive: true },
      { id: "client-04", name: "Client Four", logo: "/images/clients/client-04.png", isActive: true },
      { id: "client-05", name: "Client Five", logo: "/images/clients/client-05.png", isActive: true },
      { id: "client-06", name: "Client Six", logo: "/images/clients/client-06.png", isActive: true },
      { id: "client-07", name: "Client Seven", logo: "/images/clients/client-07.png", isActive: true },
      { id: "client-08", name: "Client Eight", logo: "/images/clients/client-08.png", isActive: true },
    ],
    isActive: true,
  },
  recognitions: {
    headingLine1: "When The Work Speaks.",
    headingLine2: "The Industry Listens.",
    lead: "Recognition is rewarding. The work that earns it matters even more.",
    description: "Every accolade represents a challenge taken on, an idea pushed further and a team that went the extra mile. We are grateful to our clients, collaborators, teams and industry peers who make these milestones possible.",
    recognitions: [
      { id: "01", award: "OOHWARDS", organization: "MAD OVER MARKETING", title: "OOH AGENCY OF THE YEAR", image: "/images/awards/OOHWARDS_OOH.png", isActive: true },
      { id: "02", award: "MOMMYS", organization: "MAD OVER MARKETING", title: "BEST MARKETING CAMPAIGN", image: "/images/awards/MOMMYS_Best.png", isActive: true },
      { id: "03", award: "MOMMYS", organization: "MAD OVER MARKETING", title: "MOM'S FAVOURITE", image: "/images/awards/MOMMYS_MOM.png", isActive: true },
      { id: "04", award: "MAVERICK AWARDS", organization: "EXCHANGE4MEDIA", title: "RISING MAVERICK AGENCY OF THE YEAR", image: "/images/awards/MAVERICK_AWARDS_Rising.png", isActive: true },
      { id: "05", award: "MAA AWARDS", organization: "ADGULLY", title: "PROMISING AGENCY OF THE YEAR", image: "/images/awards/MAA_AWARDS_Promising.png", isActive: true },
      { id: "06", award: "MADX AWARDS", organization: "THE FOUNDER MEDIA", title: "INDEPENDENT AGENCY OF THE YEAR", image: "/images/awards/MADX_AWARDS_Independent.png", isActive: true },
      { id: "07", award: "OOH PHOENIX AWARDS", organization: "THE FOUNDER MEDIA", title: "ADVERTISER OF THE YEAR", image: "/images/awards/OOH_PHOENIX_AWARDS_Advertise.png", isActive: true },
    ],
    isActive: true,
  },
};

function mergeSection<T extends object>(defaults: T, saved: unknown): T {
  const stored = saved && typeof saved === "object" && !Array.isArray(saved)
    ? saved as Partial<T>
    : {};
  return { ...defaults, ...stored };
}

export function mergeHomeContent(
  saved: Partial<Record<HomeSectionKey, unknown>>
): HomeContent {
  const whyWtt = mergeSection(
    DEFAULT_HOME_CONTENT["why-wtt"],
    saved["why-wtt"]
  );
  const savedWhyWtt = saved["why-wtt"];

  // Older saved records can be missing fields that the current card design
  // needs. Fill those fields from defaults while keeping saved copy intact.
  if (
    savedWhyWtt &&
    typeof savedWhyWtt === "object" &&
    !Array.isArray(savedWhyWtt) &&
    Array.isArray((savedWhyWtt as { philosophyItems?: unknown }).philosophyItems)
  ) {
    const savedItems = (savedWhyWtt as { philosophyItems: unknown[] }).philosophyItems;
    whyWtt.philosophyItems = savedItems
      .filter((item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object" && !Array.isArray(item)
      )
      .map((item, index) => ({
        ...(DEFAULT_HOME_CONTENT["why-wtt"].philosophyItems[index] ?? {}),
        ...item,
      })) as typeof whyWtt.philosophyItems;
  }

  return {
    hero: mergeSection(DEFAULT_HOME_CONTENT.hero, saved.hero),
    "what-we-do": mergeSection(DEFAULT_HOME_CONTENT["what-we-do"], saved["what-we-do"]),
    "why-wtt": whyWtt,
    brands: mergeSection(DEFAULT_HOME_CONTENT.brands, saved.brands),
    recognitions: mergeSection(DEFAULT_HOME_CONTENT.recognitions, saved.recognitions),
  };
}
