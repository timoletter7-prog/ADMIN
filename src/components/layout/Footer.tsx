import { Link } from "react-router-dom";
import { Gamepad2, Twitter, Youtube, MessageCircle, ExternalLink } from "lucide-react";

const footerLinks = {
  gamemodes: [
    { label: "Survival", href: "/gamemodes/survival" },
    { label: "Skyblock", href: "/gamemodes/skyblock" },
    { label: "Lifesteal", href: "/gamemodes/lifesteal" },
    { label: "Hardcore", href: "/gamemodes/hardcore" },
  ],
  community: [
    { label: "Events", href: "/events" },
    { label: "Shop", href: "/shop" },
    { label: "Profile", href: "/profile" },
    { label: "Tutorial", href: "/tutorial" },
  ],
  support: [
    { label: "Discord", href: "https://discord.gg/deltamc", external: true },
    { label: "Contact", href: "/contact" },
    { label: "FAQ", href: "/faq" },
    { label: "Rules", href: "/rules" },
  ],
};

const socialLinks = [
  { icon: MessageCircle, href: "https://discord.gg/deltamc", label: "Discord" },
  { icon: Twitter, href: "https://twitter.com/deltamc", label: "Twitter" },
  { icon: Youtube, href: "https://youtube.com/deltamc", label: "YouTube" },
];

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="container px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <Gamepad2 className="w-8 h-8 text-primary" />
              <span className="font-display text-2xl font-bold">
                DELTA<span className="text-primary">MC</span>
              </span>
            </Link>
            <p className="text-muted-foreground mb-6 max-w-sm">
              De beste Nederlandse Minecraft server met unieke gamemodes, events en een geweldige community.
            </p>
            
            {/* Server IP */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-primary/30 bg-primary/10">
              <span className="text-sm text-muted-foreground">Server IP:</span>
              <span className="font-display font-semibold text-primary">play.deltamc.nl</span>
            </div>

            {/* Social links */}
            <div className="flex items-center gap-4 mt-6">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Gamemodes */}
          <div>
            <h4 className="font-display font-semibold mb-4">Gamemodes</h4>
            <ul className="space-y-3">
              {footerLinks.gamemodes.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Community */}
          <div>
            <h4 className="font-display font-semibold mb-4">Community</h4>
            <ul className="space-y-3">
              {footerLinks.community.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-display font-semibold mb-4">Support</h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
                    >
                      {link.label}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <Link
                      to={link.href}
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} DeltaMC. Alle rechten voorbehouden.
          </p>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
