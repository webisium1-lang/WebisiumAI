import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import PricingCardWithAuth from '@/components/PricingCardWithAuth';
import AuthModal from '@/components/AuthModal';
import { 
  Sparkles, 
  Zap, 
  Globe, 
  Palette, 
  ShoppingCart,
  Users,
  Camera,
  MessageCircle,
  ArrowRight,
  Loader2,
  Check
} from 'lucide-react';
import { useLocation } from 'wouter';

// Import des images générées par IA
import dashboardInterface from '@assets/generated_images/Professional_SaaS_dashboard_interface_01e8cb0b.png';
import heroBackground from '@assets/generated_images/Premium_hero_background_pattern_0ae5d07b.png';
import aiBuilderInterface from '@assets/generated_images/AI_website_builder_interface_f6029bbc.png';

const BUSINESS_TEMPLATES = [
  { id: 'restaurant', name: 'Restaurant', icon: '🍽️', description: 'Menu, réservations, galerie' },
  { id: 'boutique', name: 'Boutique', icon: '🛍️', description: 'E-commerce, paiements, inventaire' },
  { id: 'portfolio', name: 'Portfolio', icon: '🎨', description: 'Galerie, projets, contact' },
  { id: 'entreprise', name: 'Entreprise', icon: '🏢', description: 'Services, équipe, témoignages' },
  { id: 'blog', name: 'Blog', icon: '📝', description: 'Articles, commentaires, newsletter' },
  { id: 'fitness', name: 'Fitness', icon: '💪', description: 'Cours, coaching, planning' },
  { id: 'immobilier', name: 'Immobilier', icon: '🏠', description: 'Biens, visites, contacts' },
  { id: 'auto', name: 'Automobile', icon: '🚗', description: 'Garage, vente, services' },
];

export default function WixLikeHome() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  
  // States
  const [businessDescription, setBusinessDescription] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [step, setStep] = useState(1);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  // Mutation pour créer le site
  const createSiteMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/ai/create-complete-site', data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "🎉 Site créé avec succès !",
        description: `${data.site.title} a été généré par l'IA`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/sites'] });
      // Rediriger vers l'éditeur
      setLocation(`/site/${data.site.id}/edit`);
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: error.response?.data?.message || "Impossible de créer le site",
        variant: "destructive",
      });
    }
  });
  
  const handleCreateSite = () => {
    if (!businessDescription.trim() && !selectedTemplate) {
      toast({
        title: "Information manquante",
        description: "Veuillez décrire votre projet ou choisir un template",
        variant: "destructive",
      });
      return;
    }
    
    const description = businessDescription || `Créer un site ${selectedTemplate} moderne et professionnel pour ${businessName || 'mon entreprise'}`;
    
    createSiteMutation.mutate({
      businessDescription: description,
      template: selectedTemplate,
      businessName: businessName,
      step
    });
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 relative">
      {/* Hero Section avec arrière-plan IA */}
      <div 
        className="relative bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.9), rgba(255,255,255,0.95)), url(${heroBackground})`,
          minHeight: '60vh'
        }}
      >
        <div className="container mx-auto px-6 py-12">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-6">
              Créez votre site web avec l'
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                IA Webisium
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Décrivez votre projet en quelques mots et notre IA crée un site professionnel complet. 
              Modifiez ensuite tout ce que vous voulez en temps réel !
            </p>
          
          <div className="flex items-center justify-center gap-4 mb-8">
            <Badge variant="secondary" className="px-4 py-2">
              <Sparkles className="w-4 h-4 mr-2" />
              IA Génération
            </Badge>
            <Badge variant="secondary" className="px-4 py-2">
              <Palette className="w-4 h-4 mr-2" />
              Édition Live
            </Badge>
            <Badge variant="secondary" className="px-4 py-2">
              <Globe className="w-4 h-4 mr-2" />
              Publication Instant
            </Badge>
          </div>
        </div>
      </div>
      </div>
      
      {/* Générateur IA */}
      <div className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <Card className="border-2 border-blue-200 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Sparkles className="w-6 h-6 text-blue-600" />
                Générateur IA Intelligent
              </CardTitle>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Étape 1: Description */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      1. Décrivez votre projet (optionnel)
                    </label>
                    <Textarea
                      value={businessDescription}
                      onChange={(e) => setBusinessDescription(e.target.value)}
                      placeholder="Ex: Je veux un site pour mon restaurant italien avec menu, réservations et galerie photos..."
                      rows={4}
                      className="text-lg"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      2. Nom de votre entreprise
                    </label>
                    <Input
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Ex: Ristorante Da Mario"
                      className="text-lg"
                    />
                  </div>
                  
                  <Button 
                    onClick={() => setStep(2)} 
                    className="w-full text-lg py-6"
                    disabled={!businessName.trim()}
                  >
                    Continuer
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </div>
              )}
              
              {/* Étape 2: Templates */}
              {step === 2 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h3 className="text-xl font-semibold mb-2">
                      3. Choisissez le type de site (optionnel)
                    </h3>
                    <p className="text-gray-600">
                      L'IA peut créer votre site sans template, ou vous pouvez en choisir un
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {BUSINESS_TEMPLATES.map((template) => (
                      <Card
                        key={template.id}
                        className={`cursor-pointer transition-all hover:shadow-lg ${
                          selectedTemplate === template.id
                            ? 'ring-2 ring-blue-500 bg-blue-50'
                            : 'hover:bg-gray-50'
                        }`}
                        onClick={() => setSelectedTemplate(template.id)}
                      >
                        <CardContent className="p-4 text-center">
                          <div className="text-3xl mb-2">{template.icon}</div>
                          <h4 className="font-semibold text-sm mb-1">{template.name}</h4>
                          <p className="text-xs text-gray-600">{template.description}</p>
                          {selectedTemplate === template.id && (
                            <Check className="w-5 h-5 text-blue-600 mx-auto mt-2" />
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  
                  <div className="flex gap-4">
                    <Button 
                      variant="outline" 
                      onClick={() => setStep(1)}
                      className="flex-1"
                    >
                      Retour
                    </Button>
                    <Button 
                      onClick={handleCreateSite}
                      disabled={createSiteMutation.isPending}
                      className="flex-1 text-lg py-6"
                    >
                      {createSiteMutation.isPending ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          L'IA crée votre site...
                        </>
                      ) : (
                        <>
                          <Zap className="w-5 h-5 mr-2" />
                          Créer avec l'IA
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        
        {/* Fonctionnalités */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Génération IA</h3>
              <p className="text-gray-600">
                L'IA crée un site complet avec contenu, design et fonctionnalités
              </p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Palette className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Modification Live</h3>
              <p className="text-gray-600">
                Modifiez texte, couleurs, layout en temps réel avec l'IA
              </p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingCart className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Extensions IA</h3>
              <p className="text-gray-600">
                Ajoutez boutique, blog, galerie... juste en le demandant
              </p>
            </CardContent>
          </Card>
        </div>
        
        {/* Pricing Section */}
        <div className="mt-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Choisissez votre pack
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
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

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Prêt à créer votre site ?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Rejoignez des milliers d'entrepreneurs qui font confiance à Webisium
          </p>
          
          {!user && (
            <Button 
              onClick={() => setShowAuthModal(true)} 
              size="lg" 
              className="text-lg px-8 py-4"
            >
              Commencer Gratuitement
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          )}
        </div>
      </div>
      
      {showAuthModal && (
        <AuthModal 
          onClose={() => setShowAuthModal(false)} 
        />
      )}
    </div>
  );
}