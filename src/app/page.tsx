import { Hero } from "@/components/hero/Hero";
import { Dissection } from "@/components/sections/Dissection";
import { Collection } from "@/components/catalog/Collection";
import { AtelierBand } from "@/components/sections/AtelierBand";
import { Footer } from "@/components/layout/Footer";

export default function HomePage() {
  return (
    <>
      <main>
        <Hero />
        <Dissection />
        <Collection />
        <AtelierBand />
      </main>
      <Footer />
    </>
  );
}
