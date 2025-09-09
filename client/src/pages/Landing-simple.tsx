import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Zap, Globe, Palette, Check } from "lucide-react";

export default function Landing() {
  const [email, setEmail] = useState("");

  const handleLogin = () => {
    window.location.href = "/auth/login";
  };

  const features = [
    {
      icon: <Zap className="h-6 w-6" />,
      title: "Génération IA Instantanée",
      description: "Créez votre site web en quelques secondes avec notre IA avancée"
    },
    {
      icon: <Globe className="h-6 w-6" />,
      title: "Sites Professionnels",
      description: "Des designs modernes et responsives pour tous vos besoins"
    },
    {
      icon: <Palette className="h-6 w-6" />,
      title: "Personnalisation Facile",
      description: "Modifiez votre site en temps réel avec des commandes naturelles"
    }
  ];

  const plans = [
    {
      name: "Classic",
      price: "12€",
      period: "/mois",
      description: "Parfait pour commencer",
      features: [
        "5 sites web",
        "Génération IA",
        "Templates premium",
        "Support email"
      ]
    },
    {
      name: "Medium",
      price: "29€",
      period: "/mois",
      description: "Pour les professionnels",
      features: [
        "15 sites web",
        "IA avancée",
        "Domaine personnalisé",
        "Analytics intégrés",
        "Support prioritaire"
      ],
      popular: true
    },
    {
      name: "Big",
      price: "69€",
      period: "/mois",
      description: "Pour les entreprises",
      features: [
        "Sites illimités",
        "IA premium",
        "E-commerce complet",
        "API access",
        "Support dédié"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Globe className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-primary">Webisium</span>
          </div>
          <Button onClick={handleLogin} variant="outline">
            Se connecter
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <Badge variant="secondary" className="mb-4">
            ✨ Nouveau : IA de génération de sites web
          </Badge>
          <h1 className="text-5xl font-bold mb-6 gradient-text">
            Créez votre site web parfait avec l'IA
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Webisium utilise l'intelligence artificielle pour créer des sites web professionnels 
            en quelques secondes. Décrivez votre projet et laissez notre IA faire le reste.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-md mx-auto">
            <Input
              type="email"
              placeholder="Votre email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1"
            />
            <Button onClick={handleLogin} className="w-full sm:w-auto">
              Commencer gratuitement
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Pourquoi choisir Webisium ?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center">
                <CardHeader>
                  <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">
            Choisissez votre plan
          </h2>
          <p className="text-muted-foreground text-center mb-12">
            Commencez gratuitement, puis choisissez le plan qui vous convient
          </p>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, index) => (
              <Card key={index} className={`relative ${plan.popular ? 'border-primary shadow-lg' : ''}`}>
                {plan.popular && (
                  <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                    Le plus populaire
                  </Badge>
                )}
                <CardHeader className="text-center">
                  <CardTitle>{plan.name}</CardTitle>
                  <div className="text-3xl font-bold">
                    {plan.price}
                    <span className="text-lg font-normal text-muted-foreground">{plan.period}</span>
                  </div>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-2" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button onClick={handleLogin} className="w-full" variant={plan.popular ? "default" : "outline"}>
                    Commencer
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Globe className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold text-primary">Webisium</span>
          </div>
          <p className="text-muted-foreground">
            © 2024 Webisium. Créez votre site web parfait avec l'IA.
          </p>
        </div>
      </footer>
    </div>
  );
}