import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Copy, Users, Zap, Gamepad2 } from "lucide-react";
import { useState } from "react";
import heroBg from "@/assets/hero-bg.jpg";

const HeroSection = () => {
  const [copied, setCopied] = useState(false);
  const serverIP = "play.deltamc.nl";

  const copyIP = () => {
    navigator.clipboard.writeText(serverIP);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Background image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroBg})` }}
      />
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/50 to-background" />
      {/* Animated glow effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/15 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '1s' }} />
      </div>

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(34,197,94,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(34,197,94,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />

      <div className="container relative z-10 px-4 text-center">
        {/* Server status badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-full border border-primary/30 bg-primary/10 backdrop-blur-sm animate-fade-in">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
          </span>
          <span className="text-sm font-medium text-primary">Server Online</span>
          <span className="text-muted-foreground">•</span>
          <span className="text-sm text-muted-foreground flex items-center gap-1">
            <Users className="w-3 h-3" />
            <span id="player-count">0</span> spelers online
          </span>
        </div>

        {/* Main heading */}
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-black mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <span className="text-foreground">DELTA</span>
          <span className="text-primary text-glow-green">MC</span>
        </h1>

        <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          De ultieme Nederlandse Minecraft server met 
          <span className="text-primary"> Survival</span>, 
          <span className="text-accent"> Skyblock</span>, 
          <span className="text-secondary"> Lifesteal</span> & meer!
        </p>

        {/* Server IP */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <div 
            onClick={copyIP}
            className="group flex items-center gap-3 px-6 py-4 rounded-xl border-2 border-primary/50 bg-card/50 backdrop-blur-sm cursor-pointer transition-all hover:border-primary hover:shadow-[0_0_30px_hsl(var(--neon-green)/0.3)]"
          >
            <Gamepad2 className="w-5 h-5 text-primary" />
            <span className="font-display text-lg tracking-widest text-foreground">{serverIP}</span>
            <Copy className={`w-4 h-4 transition-colors ${copied ? 'text-primary' : 'text-muted-foreground group-hover:text-primary'}`} />
          </div>
          {copied && (
            <span className="text-primary text-sm animate-fade-in">IP gekopieerd!</span>
          )}
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <Button variant="hero" size="xl" asChild>
            <Link to="/shop">
              <Zap className="w-5 h-5" />
              Shop Bekijken
            </Link>
          </Button>
          <Button variant="outline" size="xl" asChild>
            <Link to="/gamemodes">
              Gamemodes Ontdekken
            </Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          {[
            { label: "Gamemodes", value: "4+" },
            { label: "Spelers", value: "1000+" },
            { label: "Events", value: "Weekly" },
            { label: "Uptime", value: "99.9%" },
          ].map((stat) => (
            <div key={stat.label} className="gaming-card text-center py-4">
              <div className="text-3xl font-display font-bold text-primary mb-1">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
