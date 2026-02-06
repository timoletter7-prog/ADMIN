import { Link } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Sword, Mountain, Heart, TreePine, Users, Star, Shield, Zap, ArrowRight } from "lucide-react";

const gamemodes = [
  {
    id: "survival",
    name: "Survival",
    description: "Klassieke Minecraft survival ervaring met unieke features. Bouw je eigen basis, handel met andere spelers, en overleef samen in een vijandige wereld.",
    longDescription: "Onze Survival gamemode biedt de klassieke Minecraft ervaring die je kent en houdt, maar dan met extra features die het nog leuker maken. Claim je land, bouw epische bases, en word onderdeel van een actieve community.",
    icon: TreePine,
    color: "primary",
    gradient: "from-primary to-primary/60",
    features: ["Land Claims", "Player Shops", "Custom Enchants", "McMMO Skills", "Weekly Events"],
    players: "100+",
  },
  {
    id: "skyblock",
    name: "Skyblock",
    description: "Start op een klein eiland in de lucht en breid uit tot een imperium. Complete challenges en word de beste skyblock speler!",
    longDescription: "Begin met bijna niets op een klein drijvend eiland en werk je weg naar de top. Met honderden challenges, een uitgebreide economy, en competitieve island rankings is er altijd iets te doen.",
    icon: Mountain,
    color: "accent",
    gradient: "from-accent to-accent/60",
    features: ["Island Levels", "300+ Challenges", "Custom Minions", "Island Top", "Coop Play"],
    players: "80+",
  },
  {
    id: "lifesteal",
    name: "Lifesteal",
    description: "PvP-focused survival waar elke kill je een hart geeft. Verlies je laatste hart? Dan ben je voorgoed dood!",
    longDescription: "De ultieme PvP uitdaging! Elke speler die je doodt geeft jou een extra hart. Maar pas op - als iemand jou doodt, verlies je er een. Verlies je alle harten? Game over. Kun jij de top bereiken?",
    icon: Heart,
    color: "neon-pink",
    gradient: "from-[hsl(330,85%,60%)] to-[hsl(330,85%,40%)]",
    features: ["Heart Trading", "Clan Wars", "Leaderboards", "Custom Kits", "Events"],
    players: "50+",
  },
  {
    id: "hardcore",
    name: "Hardcore",
    description: "Survival op z'n moeilijkst. Eén leven, permanente dood, ultieme uitdaging. Hoever kom jij?",
    longDescription: "Voor de echte Minecraft veteranen. Hardcore biedt de ultieme survival ervaring - één leven, geen respawns. Werk samen met anderen om zo lang mogelijk te overleven en verdien exclusieve beloningen.",
    icon: Sword,
    color: "neon-orange",
    gradient: "from-[hsl(25,95%,55%)] to-[hsl(25,95%,35%)]",
    features: ["Permadeath", "Exclusive Rewards", "Survival Leaderboard", "Hard Difficulty", "Monthly Resets"],
    players: "40+",
  },
];

const GamemodesPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container px-4">
          {/* Header */}
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1 mb-4 text-sm font-medium text-primary border border-primary/30 rounded-full bg-primary/10">
              Ontdek Onze Werelden
            </span>
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-4">
              Kies Je <span className="text-primary text-glow-green">Gamemode</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Van relaxte survival tot intense PvP - DeltaMC heeft voor ieder wat wils. Kies je favoriete gamemode en begin je avontuur!
            </p>
          </div>

          {/* Gamemodes */}
          <div className="space-y-8">
            {gamemodes.map((mode, index) => (
              <div
                key={mode.id}
                className={`gaming-card overflow-visible animate-fade-in-up ${
                  index % 2 === 1 ? 'md:flex-row-reverse' : ''
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex flex-col lg:flex-row gap-8 items-center">
                  {/* Icon side */}
                  <div className="lg:w-1/3 flex justify-center">
                    <div className={`w-32 h-32 rounded-2xl bg-gradient-to-br ${mode.gradient} flex items-center justify-center shadow-2xl`}>
                      <mode.icon className="w-16 h-16 text-background" />
                    </div>
                  </div>

                  {/* Content side */}
                  <div className="lg:w-2/3">
                    <div className="flex items-center gap-3 mb-3">
                      <h2 className="text-3xl font-display font-bold">{mode.name}</h2>
                      <span className="px-3 py-1 text-xs font-medium rounded-full bg-primary/20 text-primary">
                        <Users className="w-3 h-3 inline mr-1" />
                        {mode.players} online
                      </span>
                    </div>
                    <p className="text-muted-foreground mb-6">{mode.longDescription}</p>

                    {/* Features */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      {mode.features.map((feature) => (
                        <span
                          key={feature}
                          className="px-3 py-1 text-sm rounded-lg bg-muted text-muted-foreground border border-border"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap gap-3">
                      <Button variant="hero" asChild>
                        <Link to={`/gamemodes/${mode.id}`}>
                          Meer Info
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                      </Button>
                      <Button variant="outline" asChild>
                        <Link to="/tutorial">
                          Hoe te Joinen
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* CTA Section */}
          <div className="mt-20 text-center">
            <div className="gaming-card inline-block px-12 py-8">
              <h3 className="text-2xl font-display font-bold mb-3">Klaar om te spelen?</h3>
              <p className="text-muted-foreground mb-6">
                Join nu en ontdek al onze gamemodes!
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <div className="px-6 py-3 rounded-xl border-2 border-primary/50 bg-primary/10 font-display text-lg tracking-widest">
                  play.deltamc.nl
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default GamemodesPage;
