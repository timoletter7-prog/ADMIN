import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  BookOpen, 
  Download, 
  Monitor, 
  Server, 
  Gamepad2, 
  Copy, 
  Check,
  ChevronRight,
  Play
} from "lucide-react";
import { useState } from "react";

const steps = [
  {
    id: 1,
    title: "Download Minecraft",
    description: "Zorg dat je Minecraft Java Edition hebt geïnstalleerd. Je kunt het kopen via minecraft.net.",
    icon: Download,
    tips: ["Java Edition is vereist", "Versie 1.20+ aanbevolen", "Premium account nodig"],
  },
  {
    id: 2,
    title: "Start Minecraft",
    description: "Open Minecraft en ga naar 'Multiplayer' in het hoofdmenu.",
    icon: Monitor,
    tips: ["Klik op 'Play' in de launcher", "Selecteer 'Multiplayer'", "Accepteer de online warning"],
  },
  {
    id: 3,
    title: "Server Toevoegen",
    description: "Klik op 'Add Server' en vul ons server adres in.",
    icon: Server,
    tips: ["Klik 'Add Server'", "Geef de server een naam", "Voer het IP adres in"],
  },
  {
    id: 4,
    title: "Verbinden & Spelen!",
    description: "Selecteer DeltaMC in je serverlijst en klik op 'Join Server'. Veel plezier!",
    icon: Gamepad2,
    tips: ["Dubbelklik op de server", "Kies je gamemode", "Lees /help voor commands"],
  },
];

const faqs = [
  {
    question: "Welke Minecraft versie heb ik nodig?",
    answer: "We ondersteunen Minecraft Java Edition versie 1.20 en hoger. De nieuwste versie wordt aanbevolen voor de beste ervaring.",
  },
  {
    question: "Is de server gratis?",
    answer: "Ja! Joinen en spelen is volledig gratis. We bieden optionele ranks en items aan in onze shop om de server te ondersteunen.",
  },
  {
    question: "Kan ik met Bedrock Edition joinen?",
    answer: "Momenteel ondersteunen we alleen Java Edition. Bedrock support staat op onze roadmap voor de toekomst.",
  },
  {
    question: "Hoe claim ik land?",
    answer: "Op Survival kun je land claimen met /claim. Je krijgt claim blocks door te spelen. Gebruik /trust [speler] om anderen toegang te geven.",
  },
  {
    question: "Waar vind ik de regels?",
    answer: "Typ /rules in-game of bezoek onze Discord voor de volledige serverregels. Respect voor anderen staat voorop!",
  },
];

const TutorialPage = () => {
  const [copiedIP, setCopiedIP] = useState(false);
  const serverIP = "play.deltamc.nl";

  const copyIP = () => {
    navigator.clipboard.writeText(serverIP);
    setCopiedIP(true);
    setTimeout(() => setCopiedIP(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container px-4">
          {/* Header */}
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-1 mb-4 text-sm font-medium text-secondary border border-secondary/30 rounded-full bg-secondary/10">
              <BookOpen className="w-4 h-4" />
              Handleiding
            </span>
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-4">
              Hoe te <span className="text-secondary text-glow-purple">Joinen</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              In een paar simpele stappen ben je klaar om te spelen op DeltaMC!
            </p>
          </div>

          {/* Server IP Box */}
          <div className="max-w-md mx-auto mb-16">
            <div className="gaming-card text-center">
              <p className="text-sm text-muted-foreground mb-2">Server IP Adres</p>
              <div 
                onClick={copyIP}
                className="flex items-center justify-center gap-3 px-6 py-4 rounded-xl border-2 border-primary bg-primary/10 cursor-pointer hover:bg-primary/20 transition-colors"
              >
                <span className="font-display text-2xl tracking-widest text-primary">{serverIP}</span>
                {copiedIP ? (
                  <Check className="w-5 h-5 text-primary" />
                ) : (
                  <Copy className="w-5 h-5 text-primary" />
                )}
              </div>
              {copiedIP && (
                <p className="text-sm text-primary mt-2 animate-fade-in">IP gekopieerd!</p>
              )}
            </div>
          </div>

          {/* Steps */}
          <div className="max-w-4xl mx-auto mb-20">
            <div className="space-y-6">
              {steps.map((step, index) => (
                <div
                  key={step.id}
                  className="gaming-card animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Step number & icon */}
                    <div className="flex items-center gap-4 md:flex-col md:w-24 shrink-0">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-secondary to-secondary/60 flex items-center justify-center">
                        <step.icon className="w-8 h-8 text-background" />
                      </div>
                      <span className="font-display text-3xl font-bold text-muted-foreground md:hidden">
                        {step.id}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex-grow">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="hidden md:block font-display text-sm text-muted-foreground">
                          Stap {step.id}
                        </span>
                        <ChevronRight className="hidden md:block w-4 h-4 text-muted-foreground" />
                        <h3 className="text-xl font-display font-bold">{step.title}</h3>
                      </div>
                      <p className="text-muted-foreground mb-4">{step.description}</p>
                      
                      {/* Tips */}
                      <div className="flex flex-wrap gap-2">
                        {step.tips.map((tip, i) => (
                          <span
                            key={i}
                            className="px-3 py-1 text-xs rounded-full bg-muted text-muted-foreground"
                          >
                            {tip}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ Section */}
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-display font-bold text-center mb-8">
              Veelgestelde <span className="text-primary">Vragen</span>
            </h2>
            
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div
                  key={index}
                  className="gaming-card animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <h4 className="font-display font-semibold mb-2">{faq.question}</h4>
                  <p className="text-muted-foreground text-sm">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="text-center mt-16">
            <Button variant="hero" size="xl">
              <Play className="w-5 h-5 mr-2" />
              Start Minecraft & Join Nu!
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TutorialPage;
