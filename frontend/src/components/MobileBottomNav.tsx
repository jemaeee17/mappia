import { Home, MapPin, User } from "lucide-react";
import { useState } from "react";

const MobileBottomNav = () => {
  const [active, setActive] = useState("home");

  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "track", label: "Track Order", icon: MapPin },
    { id: "profile", label: "Profile", icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-lg md:hidden">
      <div className="flex items-center justify-around py-3 pb-safe">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActive(item.id)}
              className={`mobile-nav-item ${isActive ? "active" : ""}`}
            >
              <div
                className={`rounded-xl p-2 transition-all duration-200 ${
                  isActive ? "bg-accent" : ""
                }`}
              >
                <Icon
                  className={`h-5 w-5 transition-colors ${
                    isActive ? "text-primary" : ""
                  }`}
                />
              </div>
              <span className={`font-medium ${isActive ? "text-primary" : ""}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;