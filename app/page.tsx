import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import BeforeAfterShowcase from "@/components/BeforeAfterShowcase";
import HowItWorks from "@/components/HowItWorks";
import InspirationGallery from "@/components/InspirationGallery";
import Pricing from "@/components/Pricing";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import FloatingCards, { Particles } from "@/components/FloatingCards";
import ExitOfferModal from "@/components/ExitOfferModal";

export default function Home() {
  return (
    <>
      {/* Background photo cards that keep popping up while you scroll */}
      <Particles />
      <FloatingCards />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <BeforeAfterShowcase />
        <HowItWorks />
        <InspirationGallery />
        <Pricing />
        <FAQ />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
      <ExitOfferModal />
    </>
  );
}
