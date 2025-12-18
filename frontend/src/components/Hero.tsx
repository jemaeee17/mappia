import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import heroDeliveryImage from "@/assets/hero-delivery.png";
import mapiaLogo from "@/assets/mapia_logo.png";

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden pb-12 pt-24 md:pb-20 md:pt-32">
      {/* Background decorations */}
      <div className="absolute -right-40 -top-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute -left-40 bottom-0 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />

      <div className="container relative px-4 md:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          
          {/* Content */}
          <div className="order-2 text-center lg:order-1 lg:text-left">
            <div
              className="animate-fade-up opacity-0"
              style={{ animationDelay: "0.1s" }}
            >
              <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs sm:text-sm font-medium text-accent-foreground">
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                Now Available in Saudi Arabia
              </span>
            </div>

            <h1
              className="animate-fade-up mb-6 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight text-foreground opacity-0"
              style={{ animationDelay: "0.2s" }}
            >
              Fresh Flavors Right{" "}
              <span className="text-gradient-primary block sm:inline">at Your Doorstep</span>
            </h1>

            <p
              className="animate-fade-up mb-10 text-base sm:text-lg md:text-xl leading-relaxed text-muted-foreground opacity-0 max-w-lg mx-auto lg:mx-0"
              style={{ animationDelay: "0.3s" }}
            >
              From the Philippines to the Kingdom. Mappia provides a convenient
              way to order food, ship packages, and book airport rides—all in
              one app.
            </p>

            {/* Single prominent Order Now button */}
            <div 
              className="animate-fade-up flex justify-center lg:justify-start opacity-0"
              style={{ animationDelay: "0.35s" }}
            >
               <Button 
                 onClick={() => navigate("/auth")}
                 size="lg"
                 className="h-14 sm:h-16 px-8 sm:px-10 text-lg sm:text-xl rounded-full shadow-2xl shadow-orange-500/30 hover:shadow-3xl hover:shadow-orange-500/40 hover:scale-105 transition-all duration-300"
               >
                 Order Now <ArrowRight className="ml-3 h-5 w-5 sm:h-6 sm:w-6" />
               </Button>
            </div>
          </div>

          {/* Hero Image */}
          <div
            className="animate-fade-up order-1 flex justify-center opacity-0 lg:order-2"
            style={{ animationDelay: "0.3s" }}
          >
            <div className="relative w-full max-w-[280px] sm:max-w-md lg:max-w-xl">
              {/* Glow effect behind image */}
              <div className="absolute inset-0 scale-90 rounded-full bg-gradient-to-br from-primary/30 to-secondary/20 blur-3xl" />
              
              <img
                src={heroDeliveryImage}
                alt="Mappia delivery rider on motorcycle"
                className="relative z-10 w-full h-auto animate-float drop-shadow-2xl"
              />

              {/* Floating badge - HIDDEN on mobile (<640px), VISIBLE on tablets/desktop */}
              <div className="hidden sm:block absolute -left-4 bottom-8 lg:bottom-16 z-20 animate-float rounded-2xl bg-card p-3 lg:p-4 shadow-card md:-left-8">
                <div className="flex items-center gap-3">
                    <img 
                      src={mapiaLogo} 
                      alt="Mappia Logo" 
                      className="h-8 w-8 lg:h-10 lg:w-10 object-contain" 
                    />
                   <div>
                    <div className="text-xs lg:text-sm font-semibold text-foreground">Fast & Reliable</div>
                    <div className="text-[10px] lg:text-xs text-muted-foreground">Delivery in minutes</div>
                   </div>
                </div>
              </div>

              {/* Stats badge - HIDDEN on mobile (<640px), VISIBLE on tablets/desktop */}
              <div
                className="hidden sm:block absolute -right-4 top-8 lg:top-16 z-20 animate-float rounded-2xl bg-secondary p-3 lg:p-4 shadow-teal md:-right-8"
                style={{ animationDelay: "0.5s" }}
              >
                <div className="text-center text-secondary-foreground">
                  <div className="text-xl lg:text-2xl font-bold">1000+</div>
                  <div className="text-[10px] lg:text-xs opacity-80">Happy Customers</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;