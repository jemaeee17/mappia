import { Globe, Users, Truck } from "lucide-react";
import phKsaConnectionImage from "@/assets/ph-ksa-connection.png";

const AboutMappia = () => {
  return (
    <section className="py-12 md:py-24" id="about">
      <div className="container px-4 md:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          
          {/* Content */}
          <div className="order-2 lg:order-1">
            <span className="mb-4 inline-block text-xs sm:text-sm font-semibold uppercase tracking-wider text-primary">
              About Us
            </span>
            <h2 className="mb-6 text-2xl sm:text-3xl font-bold text-foreground md:text-4xl">
              What is <span className="text-primary">Mappia</span>?
            </h2>
            <p className="mb-6 text-base sm:text-lg leading-relaxed text-muted-foreground">
              Mappia is a mobile delivery and transport platform that is
              developed in the Philippines and is now launched in Saudi Arabia.
            </p>
            <p className="mb-8 text-sm sm:text-base leading-relaxed text-muted-foreground">
              Mappia aims to provide a convenient and efficient way for users to
              order and receive a wide range of goods, and even transportation
              services, all through a user-friendly app. By partnering with
              local businesses, Mappia offers a wide range of products and
              services that users can browse and order through the app.
            </p>

            {/* Stats - Stack on mobile (<640px) to fit <300px screens, 3 columns on tablet+ */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="mb-2 flex justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent">
                    <Globe className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-foreground">2</div>
                <div className="text-sm text-muted-foreground">Countries</div>
              </div>
              <div className="text-center">
                <div className="mb-2 flex justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary/10">
                    <Users className="h-6 w-6 text-secondary" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-foreground">1000+</div>
                <div className="text-sm text-muted-foreground">Happy Users</div>
              </div>
              <div className="text-center">
                <div className="mb-2 flex justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent">
                    <Truck className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-foreground">50+</div>
                <div className="text-sm text-muted-foreground">Partners</div>
              </div>
            </div>
          </div>

          {/* Visual - Map Image */}
          <div className="order-1 lg:order-2">
            <div className="relative">
              {/* Background decoration */}
              <div className="absolute -right-8 -top-8 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
              <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-secondary/10 blur-3xl" />

              {/* Map image */}
              <div className="relative overflow-hidden rounded-3xl shadow-2xl">
                <img
                  src={phKsaConnectionImage}
                  alt="Philippines to Saudi Arabia connection map showing Manila to Riyadh route"
                  className="h-auto w-full object-cover"
                />
                
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 to-transparent" />
              </div>

              {/* Floating badge - HIDDEN on mobile, VISIBLE on Tablet (sm) & Desktop */}
              <div className="hidden sm:block absolute -bottom-4 -left-4 animate-float rounded-2xl bg-card p-3 sm:p-4 shadow-card md:-bottom-6 md:-left-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-primary shadow-orange">
                    <span className="text-lg sm:text-xl font-bold text-primary-foreground">
                      M
                    </span>
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-bold text-foreground">
                      Mappia
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground">
                      From PH to KSA
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutMappia;