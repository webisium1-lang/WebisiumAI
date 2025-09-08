import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Sparkles,
  Target,
  Palette,
  Globe,
  Zap,
  Heart,
  Briefcase,
  User,
  Book,
  Camera,
  ShoppingCart,
  Utensils,
  Music,
  Code,
  Gamepad2,
  Calendar
} from 'lucide-react';

interface OnboardingData {
  step: number;
  personalInfo: {
    firstName: string;
    lastName: string;
    company?: string;
    role?: string;
  };
  projectType: 'business' | 'personal' | 'portfolio' | 'blog' | 'ecommerce' | 'event' | 'other';
  sector: string;
  goals: string[];
  preferences: {
    design: 'modern' | 'classic' | 'creative' | 'minimal';
    colors: string;
    features: string[];
  };
  plan: 'classic' | 'medium' | 'big';
}

const PROJECT_TYPES = [
  { id: 'business', label: 'Site d\'entreprise', icon: Briefcase, description: 'Vitrine professionnelle, services, contact' },
  { id: 'ecommerce', label: 'Boutique en ligne', icon: ShoppingCart, description: 'Vente de produits, paiements, gestion stock' },
  { id: 'portfolio', label: 'Portfolio', icon: User, description: 'Présenter vos créations, expériences, CV' },
  { id: 'blog', label: 'Blog', icon: Book, description: 'Articles, actualités, partage de contenus' },
  { id: 'personal', label: 'Site personnel', icon: Heart, description: 'Famille, hobbies, événements personnels' },
  { id: 'event', label: 'Événement', icon: Calendar, description: 'Mariage, anniversaire, conférence' },
  { id: 'other', label: 'Autre', icon: Gamepad2, description: 'Projet spécifique ou personnalisé' }
] as const;

const BUSINESS_SECTORS = [
  'restaurant', 'commerce', 'consulting', 'sante', 'education', 'technologie', 
  'construction', 'beauty', 'fitness', 'legal', 'finance', 'real-estate', 'other'
];

const SECTOR_LABELS: Record<string, string> = {
  restaurant: 'Restaurant / Alimentation',
  commerce: 'Commerce / Retail',
  consulting: 'Conseil / Services',
  sante: 'Santé / Bien-être',
  education: 'Éducation / Formation',
  technologie: 'Technologie / IT',
  construction: 'Construction / BTP',
  beauty: 'Beauté / Esthétique',
  fitness: 'Sport / Fitness',
  legal: 'Juridique / Droit',
  finance: 'Finance / Assurance',
  'real-estate': 'Immobilier',
  other: 'Autre'
};

const GOALS = [
  'Augmenter la visibilité',
  'Générer des prospects',
  'Vendre en ligne',
  'Présenter mes services',
  'Partager du contenu',
  'Créer une communauté',
  'Réservations en ligne',
  'Portfolio professionnel'
];

const DESIGN_STYLES = [
  { id: 'modern', label: 'Moderne', description: 'Design épuré, tendances actuelles' },
  { id: 'classic', label: 'Classique', description: 'Intemporel, élégant, professionnel' },
  { id: 'creative', label: 'Créatif', description: 'Original, artistique, coloré' },
  { id: 'minimal', label: 'Minimaliste', description: 'Simple, focus sur le contenu' }
];

const FEATURES_BY_PLAN = {
  classic: ['Site vitrine', 'IA basique', '3 templates', 'Support email'],
  medium: ['Pages illimitées', 'IA avancée', 'Blog', 'Formulaires', 'Domaine'],
  big: ['E-commerce', 'IA PRO', 'Éditeur visuel', 'Chat support', 'Analytics']
};

export default function OnboardingFlow() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [data, setData] = useState<OnboardingData>({
    step: 1,
    personalInfo: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      company: '',
      role: ''
    },
    projectType: 'business',
    sector: 'other',
    goals: [],
    preferences: {
      design: 'modern',
      colors: 'blue',
      features: []
    },
    plan: 'medium'
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const totalSteps = 5;
  const progress = (data.step / totalSteps) * 100;

  const nextStep = () => {
    if (data.step < totalSteps) {
      setData(prev => ({ ...prev, step: prev.step + 1 }));
    }
  };

  const prevStep = () => {
    if (data.step > 1) {
      setData(prev => ({ ...prev, step: prev.step - 1 }));
    }
  };

  const updateData = (updates: Partial<OnboardingData>) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  const generateSiteWithAI = async () => {
    setIsGenerating(true);
    try {
      const response = await apiRequest('POST', '/api/ai/generate-site-onboarding', {
        projectType: data.projectType,
        sector: data.sector,
        goals: data.goals,
        designStyle: data.preferences.design,
        colorPalette: data.preferences.colors,
        businessName: data.personalInfo.company || `${data.personalInfo.firstName} ${data.personalInfo.lastName}`,
        plan: data.plan
      });

      if (response.ok) {
        const result = await response.json();
        toast({ 
          title: "🎉 Site généré avec succès !",
          description: "Votre site a été créé avec l'intelligence artificielle"
        });
        
        // Redirect to the new site editor
        setLocation(`/dashboard/sites/${result.siteId}/edit`);
      } else {
        throw new Error('Erreur lors de la génération');
      }
    } catch (error) {
      console.error('Error generating site:', error);
      toast({ 
        title: "Erreur",
        description: "Une erreur est survenue lors de la génération du site",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGoalToggle = (goal: string) => {
    const newGoals = data.goals.includes(goal) 
      ? data.goals.filter(g => g !== goal)
      : [...data.goals, goal];
    updateData({ goals: newGoals });
  };

  const handleFeatureToggle = (feature: string) => {
    const newFeatures = data.preferences.features.includes(feature)
      ? data.preferences.features.filter(f => f !== feature)
      : [...data.preferences.features, feature];
    updateData({ 
      preferences: { ...data.preferences, features: newFeatures }
    });
  };

  const renderStep = () => {
    switch (data.step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">Commençons par vous connaître</h2>
              <p className="text-muted-foreground">
                Ces informations nous aideront à personnaliser votre expérience
              </p>
            </div>

            <div className="space-y-4 max-w-md mx-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">Prénom</Label>
                  <Input
                    id="firstName"
                    value={data.personalInfo.firstName}
                    onChange={(e) => updateData({
                      personalInfo: { ...data.personalInfo, firstName: e.target.value }
                    })}
                    data-testid="input-firstname"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Nom</Label>
                  <Input
                    id="lastName"
                    value={data.personalInfo.lastName}
                    onChange={(e) => updateData({
                      personalInfo: { ...data.personalInfo, lastName: e.target.value }
                    })}
                    data-testid="input-lastname"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="company">Entreprise / Organisation (optionnel)</Label>
                <Input
                  id="company"
                  value={data.personalInfo.company}
                  onChange={(e) => updateData({
                    personalInfo: { ...data.personalInfo, company: e.target.value }
                  })}
                  placeholder="Nom de votre entreprise"
                />
              </div>

              <div>
                <Label htmlFor="role">Votre fonction (optionnel)</Label>
                <Input
                  id="role"
                  value={data.personalInfo.role}
                  onChange={(e) => updateData({
                    personalInfo: { ...data.personalInfo, role: e.target.value }
                  })}
                  placeholder="Ex: Consultant, Artisan, Développeur..."
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">Quel type de site souhaitez-vous ?</h2>
              <p className="text-muted-foreground">
                Choisissez le type qui correspond le mieux à votre projet
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
              {PROJECT_TYPES.map((type) => {
                const Icon = type.icon;
                return (
                  <Card
                    key={type.id}
                    className={`p-4 cursor-pointer transition-all hover:shadow-lg ${
                      data.projectType === type.id 
                        ? 'border-primary bg-primary/5' 
                        : 'hover:border-gray-300'
                    }`}
                    onClick={() => updateData({ projectType: type.id as any })}
                    data-testid={`project-type-${type.id}`}
                  >
                    <div className="flex items-center space-x-3 mb-2">
                      <Icon className="h-8 w-8 text-primary" />
                      <h3 className="font-semibold">{type.label}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">{type.description}</p>
                    {data.projectType === type.id && (
                      <CheckCircle className="h-5 w-5 text-primary mt-2" />
                    )}
                  </Card>
                );
              })}
            </div>

            {(data.projectType === 'business' || data.projectType === 'ecommerce') && (
              <div className="max-w-md mx-auto">
                <Label>Secteur d'activité</Label>
                <Select 
                  value={data.sector} 
                  onValueChange={(value) => updateData({ sector: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choisissez votre secteur" />
                  </SelectTrigger>
                  <SelectContent>
                    {BUSINESS_SECTORS.map(sector => (
                      <SelectItem key={sector} value={sector}>
                        {SECTOR_LABELS[sector]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">Quels sont vos objectifs ?</h2>
              <p className="text-muted-foreground">
                Sélectionnez tous les objectifs qui vous concernent
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
              {GOALS.map((goal) => (
                <div
                  key={goal}
                  className={`flex items-center space-x-3 p-4 border rounded-lg cursor-pointer transition-all ${
                    data.goals.includes(goal)
                      ? 'border-primary bg-primary/5'
                      : 'hover:border-gray-300'
                  }`}
                  onClick={() => handleGoalToggle(goal)}
                  data-testid={`goal-${goal}`}
                >
                  <Checkbox 
                    checked={data.goals.includes(goal)}
                    onChange={() => handleGoalToggle(goal)}
                  />
                  <Target className="h-5 w-5 text-primary" />
                  <span>{goal}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">Personnalisez votre design</h2>
              <p className="text-muted-foreground">
                Choisissez le style et les couleurs qui vous plaisent
              </p>
            </div>

            <div className="space-y-6 max-w-2xl mx-auto">
              {/* Design Style */}
              <div>
                <Label className="text-base font-medium">Style de design</Label>
                <div className="grid grid-cols-2 gap-4 mt-3">
                  {DESIGN_STYLES.map((style) => (
                    <Card
                      key={style.id}
                      className={`p-4 cursor-pointer transition-all ${
                        data.preferences.design === style.id
                          ? 'border-primary bg-primary/5'
                          : 'hover:border-gray-300'
                      }`}
                      onClick={() => updateData({
                        preferences: { ...data.preferences, design: style.id as any }
                      })}
                      data-testid={`design-${style.id}`}
                    >
                      <h3 className="font-semibold">{style.label}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{style.description}</p>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Color Palette */}
              <div>
                <Label className="text-base font-medium">Palette de couleurs</Label>
                <div className="grid grid-cols-4 gap-3 mt-3">
                  {[
                    { name: 'blue', colors: ['#3B82F6', '#1E40AF', '#60A5FA'] },
                    { name: 'green', colors: ['#10B981', '#047857', '#6EE7B7'] },
                    { name: 'purple', colors: ['#8B5CF6', '#7C3AED', '#A78BFA'] },
                    { name: 'red', colors: ['#EF4444', '#DC2626', '#F87171'] },
                    { name: 'orange', colors: ['#F97316', '#EA580C', '#FB923C'] },
                    { name: 'pink', colors: ['#EC4899', '#DB2777', '#F472B6'] },
                    { name: 'gray', colors: ['#6B7280', '#4B5563', '#9CA3AF'] },
                    { name: 'yellow', colors: ['#EAB308', '#CA8A04', '#FACC15'] }
                  ].map((palette) => (
                    <div
                      key={palette.name}
                      className={`p-2 border-2 rounded-lg cursor-pointer transition-all ${
                        data.preferences.colors === palette.name
                          ? 'border-primary'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => updateData({
                        preferences: { ...data.preferences, colors: palette.name }
                      })}
                    >
                      <div className="flex space-x-1">
                        {palette.colors.map((color, i) => (
                          <div
                            key={i}
                            className="w-6 h-6 rounded"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <p className="text-xs mt-1 capitalize">{palette.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">Choisissez votre abonnement</h2>
              <p className="text-muted-foreground">
                Sélectionnez le plan qui correspond à vos besoins
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {[
                { id: 'classic', name: 'Classic', price: '12€/mois', popular: false },
                { id: 'medium', name: 'Medium', price: '29€/mois', popular: true },
                { id: 'big', name: 'Big', price: '69€/mois', popular: false }
              ].map((plan) => (
                <Card
                  key={plan.id}
                  className={`p-6 cursor-pointer transition-all relative ${
                    data.plan === plan.id
                      ? 'border-primary bg-primary/5 shadow-lg'
                      : 'hover:border-gray-300 hover:shadow-md'
                  }`}
                  onClick={() => updateData({ plan: plan.id as any })}
                  data-testid={`plan-${plan.id}`}
                >
                  {plan.popular && (
                    <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary">
                      ⭐ Populaire
                    </Badge>
                  )}
                  
                  <div className="text-center">
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    <p className="text-2xl font-bold text-primary mt-2">{plan.price}</p>
                  </div>
                  
                  <Separator className="my-4" />
                  
                  <ul className="space-y-2">
                    {FEATURES_BY_PLAN[plan.id as keyof typeof FEATURES_BY_PLAN].map((feature, i) => (
                      <li key={i} className="flex items-center text-sm">
                        <CheckCircle className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  {data.plan === plan.id && (
                    <div className="mt-4 text-center">
                      <CheckCircle className="h-6 w-6 text-primary mx-auto" />
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Sparkles className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">Configuration de votre site</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-sm text-muted-foreground">
                Étape {data.step} sur {totalSteps}
              </div>
              <div className="w-32">
                <Progress value={progress} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {renderStep()}
        </div>
      </div>

      {/* Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4">
        <div className="container mx-auto flex justify-between items-center">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={data.step === 1}
            data-testid="btn-previous"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Précédent
          </Button>

          {data.step < totalSteps ? (
            <Button
              onClick={nextStep}
              data-testid="btn-next"
            >
              Suivant
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={generateSiteWithAI}
              disabled={isGenerating}
              className="bg-gradient-to-r from-primary to-primary/80"
              data-testid="btn-generate-site"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                  Génération en cours...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Créer mon site avec l'IA
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}