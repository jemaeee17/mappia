import { Zap, Utensils, MapPin, CreditCard } from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Fast Delivery",
    description: "Experience lightning-fast delivery with our optimized rider routing system.",
    color: "primary" as const,
  },
  {
    icon: Utensils,
    title: "Variety of Restaurants",
    description: "From local Filipino gems to international favorites, satisfy any craving.",
    color: "secondary" as const,
  },
  {
    icon: MapPin,
    title: "Real-Time Tracking",
    description: "Watch your delivery move on the map live, from pickup to your doorstep.",
    color: "primary" as const,
  },
  {
    icon: CreditCard,
    title: "Easy Payment Options",
    description: "Pay your way: Cash on Delivery, Credit/Debit Card, or secure MappiaPay.",
    color: "secondary" as const,
  },
];

const WhyMappia = () => {
  return (
    <section className="bg-muted/50 py-16 md:py-24">
      <div className="container">
        <div className="mb-12 text-center">
          <span className="mb-2 inline-block text-sm font-semibold uppercase tracking-wider text-primary">
            Key Benefits
          </span>
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">
            Why Choose Mappia
          </h2>
          <p className="text-lg text-muted-foreground">
            The smart choice for all your delivery needs in Saudi Arabia
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const isPrimary = feature.color === "primary";
            return (
              <div
                key={feature.title}
                className="animate-fade-up group flex flex-col items-center rounded-2xl bg-card p-6 text-center opacity-0 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
                style={{ animationDelay: `${0.1 + index * 0.1}s` }}
              >
                <div
                  className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${
                    isPrimary
                      ? "bg-gradient-to-br from-primary to-primary/80 shadow-orange"
                      : "bg-gradient-to-br from-secondary to-secondary/80 shadow-teal"
                  }`}
                >
                  <Icon className="h-7 w-7 text-white" />
                </div>
                <h3 className="mb-2 text-lg font-bold text-foreground">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WhyMappia;