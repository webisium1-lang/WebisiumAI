import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { useToast } from "@/hooks/use-toast";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { SubscriptionGuard } from "@/components/SubscriptionGuard";
import { ArrowLeft, Bot, CheckCircle, Circle, Loader } from "lucide-react";

interface SiteGenerationForm {
  businessName: string;
  sector: string;
  description: string;
  logoUrl?: string;
  colorPalette: string;
}

export default function SiteCreation() {
  const { siteId } = useParams();
  const [, setLocation] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { canUseProAI, canUseAdvancedAI, canUseBasicAI, currentPlan } = useSubscription();
  const { toast } = useToast();
  const { handleError } = useErrorHandler();
  const queryClient = useQueryClient();
  
  const [step, setStep] = useState<'form' | 'generating' | 'complete'>('form');
  const [generationProgress, setGenerationProgress] = useState(0);
  const [form, setForm] = useState<SiteGenerationForm>({
    businessName: '',
    sector: '',
    description: '',
    logoUrl: '',
    colorPalette: 'professional'
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      handleError(new Error("Unauthorized"), {
        customMessage: "Vous avez été déconnecté.",
        redirectToLogin: true
      });
    }
  }, [isAuthenticated, authLoading, handleError]);

  const createSiteMutation = useMutation({
    mutationFn: async (data: SiteGenerationForm) => {
      const siteResponse = await apiRequest("POST", "/api/sites", {
        name: data.businessName,
        sectorType: data.sector,
        businessDescription: data.description,
        logoUrl: data.logoUrl,
        colorPalette: data.colorPalette,
        isPublished: false
      });
      return siteResponse.json();
    },
    onSuccess: (site) => {
      setStep('generating');
      generateSiteContent(site.id);
    },
    onError: (error) => {
      handleError(error, {
        customMessage: "Impossible de créer le site."
      });
    },
  });

  const generateContentMutation = useMutation({
    mutationFn: async ({ siteId, formData }: { siteId: string; formData: SiteGenerationForm }) => {
      const response = await apiRequest("POST", "/api/ai/generate-site", formData);
      return { siteId, content: await response.json() };
    },
    onSuccess: async ({ siteId, content }) => {
      // Update site with generated content
      await apiRequest("PUT", `/api/sites/${siteId}`, {
        content,
        seoTitle: content.seoTitle,
        seoDescription: content.seoDescription,
      });
      
      // Generate HTML and publish
      const htmlContent = generateHTML(content);
      await apiRequest("POST", `/api/sites/${siteId}/publish`, { htmlContent });
      
      setStep('complete');
      queryClient.invalidateQueries({ queryKey: ["/api/sites"] });
      
      toast({
        title: "Site créé avec succès !",
        description: "Votre site a été généré et publié.",
      });
      
      setTimeout(() => {
        setLocation(`/site/${siteId}/edit`);
      }, 2000);
    },
    onError: (error) => {
      // Check if it's a subscription error
      if (error?.message?.includes('403') || error?.message?.includes('SUBSCRIPTION_REQUIRED')) {
        toast({
          title: "Abonnement requis",
          description: "Vous devez avoir un abonnement actif pour utiliser la génération IA.",
          variant: "destructive",
        });
        setStep('form');
        return;
      }
      handleError(error, {
        customMessage: "La génération IA a échoué. Veuillez réessayer."
      });
      setStep('form');
    },
  });

  const generateSiteContent = (siteId: string) => {
    // Simulate progress
    const progressInterval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + Math.random() * 15;
      });
    }, 500);

    generateContentMutation.mutate({ siteId, formData: form });
  };

  const generateHTML = (content: any) => {
    return `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${content.seoTitle || form.businessName}</title>
    <meta name="description" content="${content.seoDescription || form.description}">
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body { font-family: 'Inter', sans-serif; }
    </style>
</head>
<body class="bg-white">
    <header class="bg-gray-900 text-white p-4">
        <div class="container mx-auto flex justify-between items-center">
            <h1 class="text-2xl font-bold">${content.title || form.businessName}</h1>
            <nav>
                <ul class="flex space-x-4">
                    <li><a href="#accueil" class="hover:text-blue-400">Accueil</a></li>
                    <li><a href="#services" class="hover:text-blue-400">Services</a></li>
                    <li><a href="#contact" class="hover:text-blue-400">Contact</a></li>
                </ul>
            </nav>
        </div>
    </header>
    
    <main>
        <section id="accueil" class="bg-blue-600 text-white py-20">
            <div class="container mx-auto text-center">
                <h2 class="text-4xl font-bold mb-4">${content.tagline || `Bienvenue chez ${form.businessName}`}</h2>
                <p class="text-xl mb-8">${form.description}</p>
                <button class="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100">
                    Découvrir nos services
                </button>
            </div>
        </section>
        
        <section id="services" class="py-16">
            <div class="container mx-auto">
                <h2 class="text-3xl font-bold text-center mb-12">Nos Services</h2>
                <div class="grid md:grid-cols-3 gap-8">
                    ${content.services?.map((service: any) => `
                        <div class="text-center p-6 border rounded-lg">
                            <h3 class="text-xl font-semibold mb-4">${service.name}</h3>
                            <p class="text-gray-600">${service.description}</p>
                        </div>
                    `).join('') || ''}
                </div>
            </div>
        </section>
        
        <section id="contact" class="bg-gray-100 py-16">
            <div class="container mx-auto text-center">
                <h2 class="text-3xl font-bold mb-8">Contactez-nous</h2>
                <p class="text-xl text-gray-600 mb-8">N'hésitez pas à nous contacter pour plus d'informations</p>
                <div class="max-w-md mx-auto">
                    <form class="space-y-4">
                        <input type="text" placeholder="Votre nom" class="w-full p-3 border rounded-lg">
                        <input type="email" placeholder="Votre email" class="w-full p-3 border rounded-lg">
                        <textarea placeholder="Votre message" rows="4" class="w-full p-3 border rounded-lg"></textarea>
                        <button type="submit" class="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700">
                            Envoyer
                        </button>
                    </form>
                </div>
            </div>
        </section>
    </main>
    
    <footer class="bg-gray-900 text-white py-8">
        <div class="container mx-auto text-center">
            <p>&copy; 2024 ${form.businessName}. Tous droits réservés.</p>
        </div>
    </footer>
</body>
</html>`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!canUseBasicAI) {
      toast({
        title: "Abonnement requis",
        description: "Vous devez avoir un abonnement actif pour utiliser la génération IA.",
        variant: "destructive",
      });
      return;
    }
    
    if (!form.businessName || !form.sector || !form.description) {
      toast({
        title: "Formulaire incomplet",
        description: "Veuillez remplir tous les champs obligatoires.",
        variant: "destructive",
      });
      return;
    }
    createSiteMutation.mutate(form);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (step === 'generating') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <div className="animate-spin">
              <Bot className="w-12 h-12 text-primary" />
            </div>
          </div>
          <h2 className="text-2xl font-bold mb-4" data-testid="generation-title">Génération en cours...</h2>
          <p className="text-muted-foreground mb-6">Notre IA crée votre site personnalisé en analysant vos informations.</p>
          <div className="space-y-3 text-left">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5 text-chart-2" />
              <span className="text-sm">Analyse du secteur d'activité</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5 text-chart-2" />
              <span className="text-sm">Génération des textes SEO</span>
            </div>
            <div className="flex items-center space-x-3">
              <Loader className="w-5 h-5 text-primary animate-spin" />
              <span className="text-sm">Création de la structure du site...</span>
            </div>
            <div className="flex items-center space-x-3">
              <Circle className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Optimisation des images</span>
            </div>
          </div>
          <div className="mt-8">
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-1000" 
                style={{ width: `${generationProgress}%` }}
              ></div>
            </div>
            <p className="text-xs text-muted-foreground mt-2" data-testid="generation-progress">
              {Math.round(generationProgress)}% terminé
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'complete') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-24 h-24 bg-chart-2/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-chart-2" />
          </div>
          <h2 className="text-2xl font-bold mb-4" data-testid="generation-complete">Site créé avec succès !</h2>
          <p className="text-muted-foreground mb-6">Votre site a été généré et est maintenant en ligne. Redirection vers l'éditeur...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/dashboard")}
                data-testid="back-button"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour
              </Button>
              <h1 className="text-xl font-semibold">Créer un nouveau site</h1>
            </div>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <span className="px-2 py-1 bg-primary text-primary-foreground rounded">1</span>
              <span>Informations</span>
              <span className="text-muted-foreground">→</span>
              <span className="px-2 py-1 bg-muted rounded">2</span>
              <span>Génération</span>
              <span className="text-muted-foreground">→</span>
              <span className="px-2 py-1 bg-muted rounded">3</span>
              <span>Finalisation</span>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardContent className="p-8">
            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-2">Parlez-nous de votre projet</h2>
              <p className="text-muted-foreground">Notre IA utilisera ces informations pour créer un site personnalisé - que ce soit pour votre entreprise, votre activité personnelle ou votre passion.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="businessName">Nom de votre projet *</Label>
                <Input
                  id="businessName"
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  placeholder="Ex: Boulangerie Martin, Portfolio Sophie, Blog de Cuisine"
                  required
                  data-testid="input-business-name"
                />
              </div>

              <div>
                <Label htmlFor="sector">Type de projet *</Label>
                <Select value={form.sector} onValueChange={(value) => setForm({ ...form, sector: value })}>
                  <SelectTrigger data-testid="select-sector">
                    <SelectValue placeholder="Sélectionnez le type de projet" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="artisanat-alimentation">🍞 Artisanat & Alimentation</SelectItem>
                    <SelectItem value="services-conseil">💼 Services & Conseil</SelectItem>
                    <SelectItem value="sante-bien-etre">🌿 Santé & Bien-être</SelectItem>
                    <SelectItem value="commerce-retail">🛍️ Commerce & Retail</SelectItem>
                    <SelectItem value="creatif-artistique">🎨 Créatif & Artistique</SelectItem>
                    <SelectItem value="technologie">💻 Technologie</SelectItem>
                    <SelectItem value="portfolio-personnel">👤 Portfolio Personnel</SelectItem>
                    <SelectItem value="blog-personnel">📝 Blog Personnel</SelectItem>
                    <SelectItem value="cv-professionnel">📄 CV Professionnel</SelectItem>
                    <SelectItem value="evenement-famille">👨‍👩‍👧‍👦 Événement/Famille</SelectItem>
                    <SelectItem value="association-ong">🤝 Association/ONG</SelectItem>
                    <SelectItem value="passion-hobby">🎯 Passion/Hobby</SelectItem>
                    <SelectItem value="autre">🔧 Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="description">Description de votre projet *</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Ex: boulangerie artisanale à Lyon, portfolio photographe mariage, blog cuisine familiale, CV développeur web"
                  rows={4}
                  required
                  data-testid="textarea-description"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Décrivez en quelques phrases votre projet : activité, services, passion, objectifs, etc.
                </p>
              </div>

              <div>
                <Label htmlFor="logoUrl">Logo (optionnel)</Label>
                <Input
                  id="logoUrl"
                  type="url"
                  value={form.logoUrl}
                  onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                  placeholder="https://example.com/logo.png"
                  data-testid="input-logo-url"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  URL vers votre logo (PNG, JPG ou SVG recommandé)
                </p>
              </div>

              <div>
                <Label>Palette de couleurs</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                  {[
                    { id: 'professional', name: 'Professionnel', colors: ['bg-blue-500', 'bg-blue-300', 'bg-gray-100'] },
                    { id: 'nature', name: 'Nature/Zen', colors: ['bg-green-500', 'bg-green-300', 'bg-gray-100'] },
                    { id: 'creative', name: 'Créatif/Artistique', colors: ['bg-purple-500', 'bg-purple-300', 'bg-gray-100'] },
                    { id: 'warm', name: 'Chaleureux', colors: ['bg-orange-500', 'bg-orange-300', 'bg-gray-100'] },
                    { id: 'elegant', name: 'Élégant', colors: ['bg-pink-500', 'bg-pink-300', 'bg-gray-100'] },
                    { id: 'modern', name: 'Moderne', colors: ['bg-slate-500', 'bg-slate-300', 'bg-gray-100'] }
                  ].map((palette) => (
                    <button
                      key={palette.id}
                      type="button"
                      onClick={() => setForm({ ...form, colorPalette: palette.id })}
                      className={`flex items-center space-x-2 p-3 border rounded-lg cursor-pointer transition-colors ${
                        form.colorPalette === palette.id 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border hover:border-primary'
                      }`}
                      data-testid={`palette-${palette.id}`}
                    >
                      <div className="flex space-x-1">
                        {palette.colors.map((color, index) => (
                          <div key={index} className={`w-4 h-4 ${color} rounded`}></div>
                        ))}
                      </div>
                      <span className="text-sm">{palette.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex space-x-4 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation("/dashboard")}
                  className="flex-1"
                  data-testid="cancel-button"
                >
                  Annuler
                </Button>
                
                {canUseBasicAI ? (
                  <div className="flex-1 space-y-2">
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={createSiteMutation.isPending}
                      data-testid="generate-site-button"
                    >
                      {createSiteMutation.isPending ? (
                        <>
                          <Loader className="w-4 h-4 mr-2 animate-spin" />
                          Création...
                        </>
                      ) : (
                        <>
                          <Bot className="w-4 h-4 mr-2" />
                          {currentPlan === 'classic' ? 'Générer site (IA Basique)' :
                           currentPlan === 'medium' ? 'Générer site (IA Avancée)' :
                           'Générer site (IA PRO)'}
                        </>
                      )}
                    </Button>
                    <p className="text-xs text-muted-foreground text-center">
                      {currentPlan === 'classic' && '✨ Titres et slogans automatiques'}
                      {currentPlan === 'medium' && '🚀 Textes longs + SEO optimisé'}
                      {currentPlan === 'big' && '🎯 Génération complète + images IA'}
                    </p>
                  </div>
                ) : (
                  <div className="flex-1">
                    <SubscriptionGuard feature="Génération de site IA" showUpgradeCard={false}>
                      <Button
                        type="button"
                        disabled
                        className="w-full"
                        data-testid="generate-site-disabled"
                      >
                        <Bot className="w-4 h-4 mr-2" />
                        Générer mon site (Premium)
                      </Button>
                    </SubscriptionGuard>
                  </div>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
