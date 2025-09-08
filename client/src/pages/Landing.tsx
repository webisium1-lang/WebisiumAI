import { useState } from "react";
import { useLocation } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PricingCardWithAuth from "@/components/PricingCardWithAuth";
import AuthModal from "@/components/AuthModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Bot, Zap, PaintbrushVertical, ArrowRight, Star, PlayCircle } from "lucide-react";

export default function Landing() {
  const [, setLocation] = useLocation();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const scrollToPricing = () => {
    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
  };

  const features = [
    {
      icon: Bot,
      title: "Intelligence Artificielle",
      description: "Notre IA génère automatiquement du contenu professionnel adapté à votre secteur d'activité.",
      color: "text-primary"
    },
    {
      icon: Zap,
      title: "Rapidité",
      description: "Créez un site complet en quelques minutes, pas des semaines. Lancez-vous rapidement sur le marché.",
      color: "text-chart-2"
    },
    {
      icon: PaintbrushVertical,
      title: "No-Code",
      description: "Aucune compétence technique requise. Éditeur visuel intuitif avec glisser-déposer.",
      color: "text-chart-3"
    }
  ];

  const testimonials = [
    {
      name: "Sophie Martin",
      role: "Boulangerie artisanale",
      content: "En 10 minutes, j'avais un site magnifique pour ma boulangerie. L'IA a généré des textes parfaits pour présenter mes produits !",
      initials: "SM"
    },
    {
      name: "Marc Dubois",
      role: "Portfolio personnel",
      content: "J'ai créé mon portfolio de développeur avec le pack Medium. L'IA a parfaitement adapté le contenu à mon profil technique !",
      initials: "MD"
    },
    {
      name: "Amélie Lacroix",
      role: "Blog famille",
      content: "Mon blog de recettes familiales est superbe ! L'IA comprend parfaitement les projets personnels et s'adapte au ton.",
      initials: "AL"
    },
    {
      name: "Thomas Robert",
      role: "CV en ligne",
      content: "Mon CV en ligne généré par l'IA m'a permis de décrocher plusieurs entretiens. Le design est moderne et professionnel !",
      initials: "TR"
    }
  ];

  return (
    <div className="bg-background text-foreground antialiased">
      <Header onAuthClick={() => setShowAuthModal(true)} />
      
      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 gradient-bg opacity-5"></div>
        <div className="container mx-auto text-center relative">
          <div className="max-w-4xl mx-auto">
            <h1 
              className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-chart-1 bg-clip-text text-transparent"
              data-testid="hero-title"
            >
              Créez votre site parfait en quelques minutes
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto" data-testid="hero-description">
              Entreprise, portfolio, blog, CV... Notre IA s'adapte à tous vos projets pour créer des sites web personnalisés et optimisés. Simple, rapide, et sans code.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                onClick={() => setShowAuthModal(true)}
                size="lg"
                className="bg-primary text-primary-foreground hover:opacity-90 w-full sm:w-auto"
                data-testid="cta-main"
              >
                Créez votre site maintenant — essai gratuit
              </Button>
              <Button 
                onClick={scrollToPricing}
                variant="outline"
                size="lg"
                className="w-full sm:w-auto"
                data-testid="cta-pricing"
              >
                Voir les tarifs
              </Button>
            </div>
          </div>
          
          {/* Hero Visual */}
          <div className="mt-16 relative">
            <Card className="bg-card border border-border rounded-xl shadow-xl p-6 max-w-4xl mx-auto">
              <div className="bg-muted rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 bg-destructive rounded-full"></div>
                    <div className="w-3 h-3 bg-chart-3 rounded-full"></div>
                    <div className="w-3 h-3 bg-chart-2 rounded-full"></div>
                  </div>
                  <div className="text-sm text-muted-foreground">preview.webisium.io</div>
                </div>
                <div className="bg-background rounded-lg p-6 space-y-4">
                  <div className="h-4 bg-primary rounded w-32"></div>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded w-full"></div>
                    <div className="h-3 bg-muted rounded w-3/4"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                  <div className="flex space-x-4">
                    <div className="w-16 h-12 bg-muted rounded"></div>
                    <div className="w-16 h-12 bg-muted rounded"></div>
                    <div className="w-16 h-12 bg-muted rounded"></div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-center space-x-3 text-primary">
                <div className="animate-spin">
                  <Bot className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium">Génération IA en cours...</span>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/50">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4" data-testid="features-title">Pourquoi Webisium ?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Une solution complète pour créer, gérer et faire évoluer tous vos projets web - professionnels ou personnels - sans aucune compétence technique.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center p-6 bg-card rounded-xl border border-border">
                <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className={`w-8 h-8 ${feature.color}`} />
                </div>
                <h3 className="text-xl font-semibold mb-3" data-testid={`feature-title-${index}`}>{feature.title}</h3>
                <p className="text-muted-foreground" data-testid={`feature-description-${index}`}>{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4" data-testid="pricing-title">Choisissez votre pack</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Des solutions adaptées à tous vos projets : entreprises, portfolios personnels, blogs, CV, ou toute autre passion que vous souhaitez partager.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
            <PricingCardWithAuth
              title="Classic"
              price="12"
              currency="€"
              period="/mois"
              features={[
                "Site vitrine ou portfolio (3 pages)",
                "IA basique : titres & slogans personnalisés",
                "Upload logo/photo + choix de thème (3 templates)",
                "Export HTML (.zip) + hébergement monsite.webisium.io",
                "Support email (48h)"
              ]}
              buttonText="Choisir ce pack"
              buttonVariant="secondary"
              planId="classic"
              onAuthRequired={() => setShowAuthModal(true)}
              className="pricing-classic"
              data-testid="pricing-classic"
            />
            
            <PricingCardWithAuth
              title="Medium"
              price="29"
              currency="€"
              period="/mois"
              features={[
                "Tout Classic, plus :",
                "Pages illimitées",
                "IA avancée : textes longs + SEO personnalisé",
                "Formulaires de contact & galeries photo",
                "Blog personnel/professionnel (gestion articles)",
                "Hébergement + domaine personnalisé (setup guidé)",
                "Support prioritaire (<24h)"
              ]}
              buttonText="Choisir ce pack"
              buttonVariant="default"
              planId="medium"
              onAuthRequired={() => setShowAuthModal(true)}
              className="pricing-medium transform scale-105"
              popular={true}
              data-testid="pricing-medium"
            />
            
            <PricingCardWithAuth
              title="Big"
              price="69"
              currency="€"
              period="/mois"
              features={[
                "Tout Medium, plus :",
                "IA PRO : génération complète site/portfolio en 1 clic (textes + images)",
                "Éditeur visual drag & drop illimité",
                "E-commerce complet ou portfolio avancé (paiements Stripe)",
                "Blog avancé avec génération IA + planification",
                "Facturation automatique & gestion professionnelle",
                "Support chat en direct"
              ]}
              buttonText="Choisir ce pack"
              buttonVariant="destructive"
              planId="big"
              onAuthRequired={() => setShowAuthModal(true)}
              className="pricing-big"
              data-testid="pricing-big"
            />
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/50">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4" data-testid="testimonials-title">Ce que disent nos clients</h2>
            <p className="text-muted-foreground">Découvrez comment Webisium a donné vie à leurs projets web.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="p-6 bg-card rounded-xl border border-border">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                    {testimonial.initials}
                  </div>
                  <div>
                    <div className="font-semibold" data-testid={`testimonial-name-${index}`}>{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground" data-testid={`testimonial-role-${index}`}>{testimonial.role}</div>
                  </div>
                </div>
                <p className="text-muted-foreground italic" data-testid={`testimonial-content-${index}`}>"{testimonial.content}"</p>
                <div className="flex mt-4 text-chart-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Footer />
      
      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} />
      )}
    </div>
  );
}
