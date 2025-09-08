export default function Footer() {
  const footerSections = [
    {
      title: "Produit",
      links: [
        { name: "Fonctionnalités", href: "#" },
        { name: "Tarifs", href: "#" },
        { name: "Templates", href: "#" },
        { name: "Intégrations", href: "#" },
      ]
    },
    {
      title: "Support",
      links: [
        { name: "Centre d'aide", href: "#" },
        { name: "Guides", href: "#" },
        { name: "API", href: "#" },
        { name: "Contact", href: "#" },
      ]
    },
    {
      title: "Légal",
      links: [
        { name: "CGV", href: "/legal/terms" },
        { name: "Confidentialité", href: "/legal/privacy" },
        { name: "Cookies", href: "/legal/cookies" },
        { name: "Mentions légales", href: "/legal/notices" },
      ]
    }
  ];

  return (
    <footer className="bg-card border-t border-border py-12 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
                W
              </div>
              <span className="text-lg font-bold" data-testid="footer-logo">WEBISIUM</span>
            </div>
            <p className="text-muted-foreground text-sm" data-testid="footer-description">
              Créez des sites web professionnels en quelques minutes avec l'intelligence artificielle.
            </p>
          </div>
          
          {footerSections.map((section, index) => (
            <div key={index}>
              <h4 className="font-semibold mb-4" data-testid={`footer-section-title-${index}`}>
                {section.title}
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {section.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <a
                      href={link.href}
                      className="hover:text-foreground transition-colors"
                      data-testid={`footer-link-${index}-${linkIndex}`}
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        
        <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p data-testid="footer-copyright">
            © 2024 Webisium. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}
