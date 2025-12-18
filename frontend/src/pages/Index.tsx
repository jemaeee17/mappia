import Header from "@/components/Header";
import MobileBottomNav from "@/components/MobileBottomNav";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import HowItWorks from "@/components/HowItWorks"; 
import AboutMappia from "@/components/AboutMappia";
import WhyMappia from "@/components/WhyMappia";
import Testimonials from "@/components/Testimonials";
import PartnersMarquee from "@/components/PartnersMarquee";
import DownloadApp from "@/components/DownloadApp";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <section id="services">
          <Services />
        </section>
        <section id="simple-process">
          <HowItWorks />
        </section>
        <section id="key-benefits">
          <WhyMappia />
        </section>
        <AboutMappia />
        <Testimonials />
        <PartnersMarquee />
        <DownloadApp />
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
};

export default Index;