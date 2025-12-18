import { Utensils, Package, Car } from "lucide-react";
import foodDeliveryImage from "@/assets/food-delivery.jpg";
import packageDeliveryImage from "@/assets/package-delivery.jpg";
import airportTransferImage from "@/assets/airport-transfer.jpg";

const services = [
  {
    id: "food",
    icon: Utensils,
    title: "Food Delivery",
    description:
      "Craving something delicious? From local hidden gems to favorites like Jollibee, we deliver your cravings fast.",
    features: ["Filipino favorites", "Local restaurants", "Fast delivery"],
    color: "primary" as const,
    image: foodDeliveryImage,
  },
  {
    id: "packages",
    icon: Package,
    title: "Package Delivery",
    description:
      "Ship with ease. From small parcels to large shipments, trust us to deliver your packages safely and on time.",
    features: ["Same-day delivery", "Real-time tracking", "Insured packages"],
    color: "secondary" as const,
    image: packageDeliveryImage,
  },
  {
    id: "transport",
    icon: Car,
    title: "Airport Pick & Drop",
    description:
      "Travel made easy. Reliable airport transfers to get your trip off to a great start. No more waiting in lines.",
    features: ["Professional drivers", "Flight monitoring", "Meet & greet"],
    color: "secondary" as const,
    image: airportTransferImage,
  },
];

const Services = () => {
  return (
    <section className="py-16 md:py-24" id="services">
      <div className="container">
        <div className="mb-12 text-center md:mb-16">
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">
            Our Services
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Everything you need, delivered with care and speed
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {services.map((service, index) => {
            const Icon = service.icon;
            const isPrimary = service.color === "primary";
            return (
              <div
                key={service.id}
                id={service.id}
                className="service-card group animate-fade-up overflow-hidden opacity-0"
                style={{ animationDelay: `${0.1 + index * 0.1}s` }}
              >
                {/* Image */}
                <div className="relative -mx-6 -mt-6 mb-6 h-48 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                  
                  {/* Icon overlay */}
                  <div
                    className={`absolute bottom-4 left-4 flex h-12 w-12 items-center justify-center rounded-xl shadow-lg ${
                      isPrimary
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                </div>

                {/* Content */}
                <h3 className="mb-3 text-xl font-bold text-foreground">
                  {service.title}
                </h3>
                <p className="mb-4 leading-relaxed text-muted-foreground">
                  {service.description}
                </p>

                {/* Features list */}
                <ul className="space-y-2">
                  {service.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <div
                        className={`h-1.5 w-1.5 rounded-full ${
                          isPrimary ? "bg-primary" : "bg-secondary"
                        }`}
                      />
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* Hover indicator */}
                <div
                  className={`absolute bottom-0 left-0 h-1 w-0 transition-all duration-300 group-hover:w-full ${
                    isPrimary ? "bg-primary" : "bg-secondary"
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Services;