import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { LogIn, Menu } from "lucide-react"; 
import mapiaLogo from "@/assets/mapia_logo.png";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Helper to scroll to sections smoothly
  const scrollToSection = (id: string) => {
    console.log(`Attempting to scroll to: ${id}, current path: ${location.pathname}`);
    
    // If we're not on the homepage, navigate there first with hash
    if (location.pathname !== "/") {
      console.log(`Navigating to homepage with hash: #${id}`);
      navigate(`/#${id}`);
      
      // After navigation, try to scroll
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          console.log(`Element found after navigation, scrolling...`);
          element.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
          });
        } else {
          console.warn(`Element with id "${id}" not found after navigation`);
          // Try alternative - scroll after a longer delay
          setTimeout(() => {
            const element = document.getElementById(id);
            if (element) {
              element.scrollIntoView({ behavior: 'smooth' });
            }
          }, 500);
        }
      }, 300);
    } else {
      // We're already on homepage
      const element = document.getElementById(id);
      if (element) {
        console.log(`Element found, scrolling...`);
        element.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      } else {
        console.warn(`Element with id "${id}" not found on homepage`);
        // Scroll to top as fallback
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  // Handle logo click to go to homepage and scroll to top
  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate("/");
    }
  };

  // Navigate to auth with sign up tab preselected
  const handleSignUpClick = () => {
    navigate("/auth?tab=signup");
  };

  // Navigate to auth with sign in tab preselected
  const handleSignInClick = () => {
    navigate("/auth?tab=signin");
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-lg">
      <div className="container flex h-16 items-center justify-between md:h-20">
        {/* Logo */}
        <a 
          href="/" 
          className="flex items-center gap-2"
          onClick={handleLogoClick}
        >
          <img 
            src={mapiaLogo} 
            alt="Mappia Logo" 
            className="h-10 w-10 object-contain" 
          />
          <span className="text-xl font-bold text-foreground">Mappia</span>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          <button 
            onClick={() => scrollToSection('key-benefits')} 
            className="text-sm font-medium hover:text-primary transition-colors"
          >
            Features
          </button>

          <button 
            onClick={() => scrollToSection('services')} 
            className="text-sm font-medium hover:text-primary transition-colors"
          >
            Services
          </button>

          <button 
            onClick={() => scrollToSection('simple-process')} 
            className="text-sm font-medium hover:text-primary transition-colors"
          >
            How It Works
          </button>

          <button 
            onClick={() => navigate("/restaurants")}
            className="text-sm font-medium hover:text-primary transition-colors"
          >
            Restaurants
          </button>

          <button 
            onClick={() => scrollToSection('contact')} 
            className="text-sm font-medium hover:text-primary transition-colors"
          >
            Contact
          </button>

          <div className="h-4 w-px bg-border mx-2"></div>

          <button 
            onClick={handleSignInClick}
            className="text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            Sign In
          </button>
          
          <Button 
            onClick={handleSignUpClick}
            className="gap-2 rounded-xl px-6 shadow-orange hover:shadow-lg transition-all"
          >
            <LogIn className="h-4 w-4" />
            Sign Up
          </Button>
        </nav>

        <button className="md:hidden p-2 text-foreground">
          <Menu className="h-6 w-6" />
        </button>
      </div>
    </header>
  );
};

export default Header;