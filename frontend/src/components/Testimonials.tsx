import { Star, User } from "lucide-react";

const testimonials = [
  {
    name: "Sarah M.",
    role: "Customer",
    content: "Mappia saved my dinner party! The delivery was faster than expected and the food arrived hot.",
    rating: 5,
  },
  {
    name: "Kuy's Grill",
    role: "Restaurant Partner",
    content: "Since joining Mappia, our orders have doubled. The merchant dashboard is so easy to use.",
    rating: 5,
  },
  {
    name: "Mark D.",
    role: "Rider",
    content: "Great flexible income. The app is stable and the map routing is very accurate.",
    rating: 5,
  },
];

const Testimonials = () => {
  return (
    <section className="py-16 bg-orange-50/50">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground">What People Say</h2>
          <p className="text-muted-foreground">Trusted by customers, partners, and riders</p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 hover:shadow-md transition-shadow">
              <div className="flex gap-1 mb-4">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-orange-400 text-orange-400" />
                ))}
              </div>
              <p className="text-gray-600 italic mb-6">"{t.content}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-gray-500" />
                </div>
                <div>
                  <div className="font-bold text-sm text-gray-900">{t.name}</div>
                  <div className="text-xs text-orange-600 font-medium">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;