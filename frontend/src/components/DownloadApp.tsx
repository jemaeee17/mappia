import { Apple, Play, Smartphone, Star } from "lucide-react";
import appMockupImage from "@/assets/app-mockup.png";
import qrCodeImage from "@/assets/qr code.png";

const DownloadApp = () => {
  return (
    <section className="relative overflow-hidden bg-foreground py-12 md:py-24">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute -left-20 -top-20 h-64 w-64 md:h-80 md:w-80 rounded-full border-[30px] md:border-[40px] border-primary" />
        <div className="absolute -bottom-20 -right-20 h-72 w-72 md:h-96 md:w-96 rounded-full border-[30px] md:border-[40px] border-secondary" />
      </div>

      <div className="container relative px-4 md:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          
          {/* Content */}
          <div className="text-center lg:text-left">
            
            {/* Tag */}
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary">
              <Smartphone className="h-3 w-3 sm:h-4 sm:w-4" />
              Available Now
            </div>

            {/* Heading */}
            <h2 className="mb-4 text-3xl sm:text-4xl md:text-5xl font-bold text-background leading-tight">
              Download the{" "}
              <span className="text-primary block sm:inline">Mappia App</span>
            </h2>

            {/* Description */}
            <p className="mb-6 text-base sm:text-lg text-background/70 max-w-md mx-auto lg:mx-0">
              Get the full Mappia experience on your smartphone. Order food,
              ship packages, and book rides—all at your fingertips.
            </p>

            {/* Rating */}
            <div className="mb-8 flex flex-col sm:flex-row items-center justify-center gap-2 lg:justify-start text-sm sm:text-base">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className="h-4 w-4 sm:h-5 sm:w-5 fill-primary text-primary"
                  />
                ))}
              </div>
              <div className="flex gap-2 items-center">
                <span className="text-background/80 font-medium">4.8 Rating</span>
                <span className="text-background/50 hidden sm:inline">•</span>
                <span className="text-background/80">1000+ Downloads</span>
              </div>
            </div>

            {/* Download Section Container */}
            <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
              
              {/* Left Column: Buttons */}
              <div className="flex flex-col gap-3 sm:gap-4 w-full max-w-[320px] mx-auto lg:mx-0">
                
                {/* Google Play Button */}
                <a
                  href="https://median.co/share/lerawn#apk"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 rounded-2xl bg-background px-5 py-3 sm:px-6 sm:py-4 transition-all duration-300 hover:scale-105 hover:shadow-xl"
                >
                  <Play className="h-6 w-6 sm:h-8 sm:w-8 fill-foreground text-foreground transition-colors group-hover:text-primary shrink-0" />
                  <div className="text-left">
                    <div className="text-[10px] sm:text-xs text-muted-foreground">Get it on</div>
                    <div className="text-sm sm:text-base font-semibold text-foreground leading-tight">
                      Google Play
                    </div>
                  </div>
                </a>

                {/* App Store Button */}
                <a
                  href="#"
                  className="group flex items-center gap-3 rounded-2xl border-2 border-background/20 bg-transparent px-5 py-3 sm:px-6 sm:py-4 transition-all duration-300 hover:border-background/40 hover:bg-background/10"
                >
                  <Apple className="h-6 w-6 sm:h-8 sm:w-8 text-background transition-colors group-hover:text-primary shrink-0" />
                  <div className="text-left">
                    <div className="text-[10px] sm:text-xs text-background/60">Coming soon on</div>
                    <div className="text-sm sm:text-base font-semibold text-background leading-tight">
                      App Store
                    </div>
                  </div>
                </a>
              </div>

              {/* Right Column: QR Code (Hidden on mobile/tablet, visible on large screens) */}
              <div className="hidden flex-col items-center justify-center gap-3 rounded-2xl bg-background/5 p-6 text-center backdrop-blur-sm lg:flex">
                <div className="rounded-xl bg-background p-3 shadow-lg">
                  <img 
                    src={qrCodeImage} 
                    alt="Scan to download Mappia app" 
                    className="h-28 w-28 object-contain"
                  />
                </div>
                <div>
                  <div className="font-semibold text-background text-sm">Scan to Download</div>
                  <div className="text-xs text-background/60">For iOS & Android</div>
                </div>
              </div>
            </div>

          </div>

          {/* Phone Mockup Image */}
          <div className="flex justify-center lg:justify-end mt-4 lg:mt-0">
            <div className="relative w-full max-w-[260px] sm:max-w-sm lg:max-w-md">
              {/* Glow effect */}
              <div className="absolute inset-0 scale-90 rounded-full bg-primary/30 blur-3xl" />

              <img
                src={appMockupImage}
                alt="Mappia App Interface"
                className="relative z-10 w-full h-auto animate-float drop-shadow-2xl"
              />

              {/* Floating features - Hidden on tiny screens (<640px) to prevent clutter/overflow */}
              <div className="hidden sm:block absolute -left-4 top-1/4 animate-float rounded-xl bg-background p-3 shadow-lg md:-left-8">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                    <span className="text-sm">🍔</span>
                  </div>
                  <span className="text-sm font-medium text-foreground">Food</span>
                </div>
              </div>

              <div
                className="hidden sm:block absolute -right-4 top-1/3 animate-float rounded-xl bg-background p-3 shadow-lg md:-right-8"
                style={{ animationDelay: "0.3s" }}
              >
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/10">
                    <span className="text-sm">📦</span>
                  </div>
                  <span className="text-sm font-medium text-foreground">Packages</span>
                </div>
              </div>

              <div
                className="hidden sm:block absolute -left-2 bottom-1/4 animate-float rounded-xl bg-background p-3 shadow-lg md:-left-6"
                style={{ animationDelay: "0.5s" }}
              >
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/10">
                    <span className="text-sm">✈️</span>
                  </div>
                  <span className="text-sm font-medium text-foreground">Airport</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DownloadApp;