import { Search, ShoppingCart, CreditCard, MapPin } from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "1. Browse Restaurants",
    description: "Explore a wide variety of local favorites and top-rated restaurants near you.",
    color: "bg-orange-100 text-orange-600",
  },
  {
    icon: ShoppingCart,
    title: "2. Add to Cart",
    description: "Select your favorite meals and customize them to your taste.",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: CreditCard,
    title: "3. Place Order",
    description: "Pay securely using MappiaPay or Cash on Delivery.",
    color: "bg-green-100 text-green-600",
  },
  {
    icon: MapPin,
    title: "4. Track Delivery",
    description: "Watch your Rider bring your food straight to your doorstep in real-time.",
    color: "bg-purple-100 text-purple-600",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-16 md:py-24 bg-white relative overflow-hidden">
      <div className="container">
        <div className="text-center mb-16">
          <span className="text-primary font-bold tracking-wider uppercase text-sm">Simple Process</span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-2">
            How Mappia Works
          </h2>
          <p className="text-muted-foreground mt-4 text-lg">
            From craving to dining in just 4 simple steps
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-4 relative">
          {/* Connecting Line (Desktop Only) */}
          <div className="hidden md:block absolute top-12 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-orange-200 via-blue-200 to-purple-200 -z-10" />

          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div 
                key={index} 
                className="flex flex-col items-center text-center group animate-fade-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`w-24 h-24 rounded-3xl flex items-center justify-center mb-6 shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${step.color} border-4 border-white`}>
                  <Icon className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed px-2">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;