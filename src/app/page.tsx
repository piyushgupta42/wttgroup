import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

import HeroSection from "../components/home/HeroSection";
import WhyWttSection from "../components/home/WhyWttSection";
import ClientsSection from "../components/home/ClientsSection";
import AwardsSection from "../components/home/AwardsSection";
import WhatWeDoSection from "../components/home/WhatWeDoSection";
import SectionSnap from "../components/home/SectionSnap";
import { getHomePageData } from "../lib/home/get-home-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const home = await getHomePageData();
  return (
    <>
      <SectionSnap />

      <main className="w-full max-w-full overflow-x-hidden bg-black">
        <Header />

        {home.hero.isActive && (
          <section data-snap-section className="w-full max-w-full overflow-hidden">
            <HeroSection content={home.hero} />
          </section>
        )}

        {home["what-we-do"].isActive && (
          <section data-snap-section className="w-full max-w-full overflow-hidden">
            <WhatWeDoSection content={home["what-we-do"]} />
          </section>
        )}

        {home["why-wtt"].isActive && (
          <section data-snap-section className="w-full max-w-full overflow-hidden">
            <WhyWttSection content={home["why-wtt"]} />
          </section>
        )}

        {home.brands.isActive && (
          <section data-snap-section className="w-full max-w-full overflow-hidden">
            <ClientsSection content={home.brands} />
          </section>
        )}

        {home.recognitions.isActive && (
          <section data-snap-section className="w-full max-w-full overflow-hidden">
            <AwardsSection content={home.recognitions} />
          </section>
        )}
        <section
          data-snap-section
          className="w-full max-w-full overflow-hidden"
        >
          <Footer />
        </section>
      </main>
    </>
  );
}
