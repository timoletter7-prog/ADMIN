import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sword, Mountain, Heart, TreePine, ArrowRight } from "lucide-react";

const gamemodes = [
  {
    id: "survival",
    name: "Survival",
    description: "Klassieke Minecraft survival ervaring met een twist. Bouw, ontdek en overleef!",
    icon: TreePine,
    color: "neon-green",
    gradient: "from-primary to-primary/60",
    players: "100+",
  },
  {
    id: "skyblock",
    name: "Skyblock",
    description: "Start op een klein eiland in de lucht. Breid uit en word de beste!",
    icon: Mountain,
    color: "neon-cyan",
    gradient: "from-accent to-accent/60",
    players: "80+",
  },
  {
    id: "lifesteal",
    name: "Lifesteal",
    description: "Elke kill geeft je een extra hart. Verlies je alle harten? Game over!",
    icon: Heart,
    color: "neon-pink",
    gradient: "from-neon-pink to-neon-pink/60",
    players: "50+",
  },
  {
    id: "hardcore",
    name: "Hardcore",
    description: "Survival op z'n moeilijkst. Één leven, geen tweede kansen!",
    icon: Sword,
    color: "neon-orange",
    gradient: "from-neon-orange to-neon-orange/60",
    players: "40+",
  },
];

const GamemodesSection = () => {
  return (
    <section className="py-24 bg-gradient-gaming relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(34,197,94,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(34,197,94,0.02)_1px,transparent_1px)] bg-[size:100px_100px]" />
      
      <div className="container relative z-10 px-4">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1 mb-4 text-sm font-medium text-primary border border-primary/30 rounded-full bg-primary/10">
            Gamemodes
          </span>
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
            Kies Je <span className="text-primary text-glow-green">Avontuur</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Van klassieke survival tot intense lifesteal - er is voor ieder wat wils!
          </p>
        </div>

        {/* Gamemodes grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {gamemodes.map((mode, index) => (
            <Link
              key={mode.id}
              to={`/gamemodes/${mode.id}`}
              className="group gaming-card flex flex-col h-full animate-fade-in-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Icon */}
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${mode.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <mode.icon className="w-7 h-7 text-background" />
              </div>

              {/* Content */}
              <h3 className="text-xl font-display font-bold mb-2 group-hover:text-primary transition-colors">
                {mode.name}
              </h3>
              <p className="text-muted-foreground text-sm mb-4 flex-grow">
                {mode.description}
              </p>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <span className="text-sm text-muted-foreground">
                  <span className="text-primary font-semibold">{mode.players}</span> spelers
                </span>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </div>
            </Link>
          ))}
        </div>

        {/* View all button */}
        <div className="text-center mt-12">
          <Button variant="outline" size="lg" asChild>
            <Link to="/gamemodes">
              Alle Gamemodes Bekijken
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default GamemodesSection;
