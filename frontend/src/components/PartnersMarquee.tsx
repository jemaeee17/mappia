import foodDeliveryImage from "@/assets/food-delivery.jpg";

// UPDATE: Added the official Mappia.site image links
const partners = [
  {
    name: "Jollibee",
    logo: "https://mappia.site/wp-content/uploads/2024/10/jolibee-2.png" 
  },
  {
    name: "Kuy's Grill",
    logo: "https://mappia.site/wp-content/uploads/2024/10/kuys-768x768.jpg" 
  },
  {
    name: "Black Pinoy",
    logo: "https://mappia.site/wp-content/uploads/2024/10/blackpinoy.png" 
  },
  {
    name: "Sarap Inasal",
    logo: "https://mappia.site/wp-content/uploads/2024/10/417413074_1553609672108570_2671874982592210518_n.jpg" 
  },
  {
    name: "Pinas Supermarket",
    logo: "https://mappia.site/wp-content/uploads/2024/10/pinas1.png" 
  },
];

const PartnersMarquee = () => {
  return (
    <section className="relative overflow-hidden py-16 md:py-24">
      {/* Background image with overlay */}
      <div className="absolute inset-0">
        <img
          src={foodDeliveryImage}
          alt="Filipino food background"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-background/95 backdrop-blur-sm" />
      </div>

      <div className="container relative mb-10 text-center">
        <span className="mb-2 inline-block text-sm font-semibold uppercase tracking-wider text-primary">
          Our Partners
        </span>
        <h2 className="text-2xl font-bold text-foreground md:text-3xl">
          Variety at Its Best
        </h2>
        <p className="mt-2 text-muted-foreground">
          From your favorite Filipino restaurants to local gems
        </p>
      </div>

      {/* Marquee container */}
      <div className="relative">
        {/* Fade edges */}
        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-24 bg-gradient-to-r from-background to-transparent" />
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-24 bg-gradient-to-l from-background to-transparent" />

        {/* Marquee track */}
        <div className="flex animate-marquee">
          {/* We map twice to create the seamless loop effect */}
          {[...partners, ...partners].map((partner, index) => (
            <div
              key={index}
              className="mx-4 flex min-w-max items-center justify-center rounded-2xl border border-border bg-card px-6 py-4 shadow-card transition-all duration-300 hover:border-primary/30 hover:shadow-card-hover md:mx-6 md:px-8 md:py-5"
            >
              <div className="flex items-center gap-4">
                {/* Logo Image Container */}
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white p-1 shadow-sm md:h-14 md:w-14">
                  <img 
                    src={partner.logo} 
                    alt={`${partner.name} logo`}
                    className="h-full w-full object-contain"
                    // TypeScript Safe Error Handling
                    onError={(e) => {
                      const target = e.currentTarget as HTMLImageElement;
                      target.style.display = 'none'; 
                      const fallback = target.nextElementSibling as HTMLElement;
                      if (fallback) {
                        fallback.style.display = 'block';
                      }
                    }}
                  />
                  {/* Fallback Text Initial (Hidden by default) */}
                  <span className="hidden text-lg font-bold text-primary">
                    {partner.name.charAt(0)}
                  </span>
                </div>
                
                <span className="text-base font-semibold text-foreground md:text-lg">
                  {partner.name}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PartnersMarquee;