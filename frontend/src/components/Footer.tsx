import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from "lucide-react";

const Footer = () => {
  return (
    // Added id="contact" for the Header scroll link
    <footer id="contact" className="border-t border-border bg-card pb-24 pt-16 md:pb-12">
      <div className="container">
        <div className="grid gap-8 md:grid-cols-4">
          
          {/* 1. Brand Section */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-orange">
                <span className="text-xl font-bold text-primary-foreground">M</span>
              </div>
              <span className="text-xl font-bold text-foreground">Mappia</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Delivering happiness from the Philippines to Saudi Arabia.
            </p>
            {/* Added Company Name Context */}
            <p className="text-xs font-semibold text-muted-foreground/80">
              Powered by Smart Inbox Technology
            </p>
          </div>

          {/* 2. Contact Info (Updated with Address & New Details) */}
          <div>
            <h3 className="font-bold mb-4 text-foreground">Contact</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-1 shrink-0" /> 
                <span>
                  Building no. 5330 Najd Street<br />
                  Almazrouuiah 32414<br />
                  Dammam, Saudi Arabia
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0" /> inquire@mappia.site
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0" /> 0571041444
              </li>
            </ul>
          </div>

          {/* 3. Company Links */}
          <div>
            <h3 className="font-bold mb-4 text-foreground">Company</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <a href="#" className="hover:text-primary transition-colors">About Us</a>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition-colors">Careers</a>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
              </li>
            </ul>
          </div>

          {/* 4. Social Media Links */}
          <div>
            <h3 className="font-bold mb-4 text-foreground">Follow Us</h3>
            <div className="flex gap-4">
              <a href="#" className="bg-muted p-2 rounded-full hover:bg-primary hover:text-white transition-colors text-muted-foreground">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="bg-muted p-2 rounded-full hover:bg-primary hover:text-white transition-colors text-muted-foreground">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="bg-muted p-2 rounded-full hover:bg-primary hover:text-white transition-colors text-muted-foreground">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright (Updated) */}
        <div className="mt-12 border-t border-border pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            © 2025 Smart Inbox Technology. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;