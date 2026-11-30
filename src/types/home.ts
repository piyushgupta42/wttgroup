export const HOME_SECTION_KEYS = [
  "hero",
  "what-we-do",
  "why-wtt",
  "brands",
  "recognitions",
] as const;

export type HomeSectionKey = (typeof HOME_SECTION_KEYS)[number];

export interface HomeHeroContent {
  eyebrow: string;
  headline: string;
  accentText: string;
  description: string;
  backgroundVideo: string;
  mobileBackgroundVideo: string;
  scrollText: string;
  isActive: boolean;
}

export interface HomeServiceItem {
  number: string;
  title: string;
  description: string;
}

export interface WhatWeDoContent {
  headlineLine1: string;
  headlineAccent: string;
  paragraphs: string[];
  services: HomeServiceItem[];
  image: string;
  imageEyebrow: string;
  imageCaption: string;
  imageTitle: string;
  imageAccent: string;
  imageBottomLine: string;
  bottomText: string;
  isActive: boolean;
}

export interface WhyWttItem {
  id: string;
  number: string;
  title: string;
  lead: string;
  description: string;
}

export interface WhyWttContent {
  headingLine1: string;
  headingLine2: string;
  headingAccent: string;
  lead: string;
  description: string;
  philosophyItems: WhyWttItem[];
  isActive: boolean;
}

export interface HomeBrandItem {
  id: string;
  name: string;
  logo: string;
  isActive: boolean;
}

export interface HomeBrandsContent {
  headingLine1: string;
  headingLine2: string;
  headingAccent: string;
  lead: string;
  description: string;
  totalLabel: string;
  brands: HomeBrandItem[];
  isActive: boolean;
}

export interface HomeRecognitionItem {
  id: string;
  award: string;
  organization: string;
  title: string;
  image: string;
  isActive: boolean;
}

export interface HomeRecognitionsContent {
  headingLine1: string;
  headingLine2: string;
  lead: string;
  description: string;
  recognitions: HomeRecognitionItem[];
  isActive: boolean;
}

export interface HomeContent {
  hero: HomeHeroContent;
  "what-we-do": WhatWeDoContent;
  "why-wtt": WhyWttContent;
  brands: HomeBrandsContent;
  recognitions: HomeRecognitionsContent;
}
