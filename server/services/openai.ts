import OpenAI from "openai";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || "demo-key" 
});

interface SiteGenerationParams {
  businessName: string;
  sector: string;
  description: string;
  colorPalette: string;
}

interface SiteContent {
  title: string;
  tagline: string;
  seoTitle: string;
  seoDescription: string;
  services: Array<{
    name: string;
    description: string;
  }>;
  pages: Array<{
    slug: string;
    title: string;
    content: string;
  }>;
}

class OpenAIService {
  async generateSiteContent(params: SiteGenerationParams): Promise<SiteContent> {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "demo-key") {
      // Return mock content when no API key is available
      return this.getMockContent(params);
    }

    try {
      const prompt = `Créez le contenu complet d'un site web avec les informations suivantes:
      
Nom du projet: ${params.businessName}
Type de projet: ${params.sector}
Description: ${params.description}
Palette de couleurs: ${params.colorPalette}

Adaptez le contenu selon le type de projet (entreprise, portfolio personnel, blog, CV, etc.).
Générez un contenu professionnel et optimisé SEO en français incluant:
- Un titre principal accrocheur adapté au type de projet
- Un slogan/tagline personnalisé
- Un titre SEO optimisé
- Une meta description SEO
- Au moins 3 sections/services/compétences principales selon le contexte
- 3 pages principales adaptées au projet (ex: accueil/à-propos/contact pour portfolio, accueil/services/contact pour entreprise)

Répondez uniquement en JSON avec cette structure exacte:
{
  "title": "titre principal",
  "tagline": "slogan accrocheur", 
  "seoTitle": "titre SEO optimisé",
  "seoDescription": "meta description SEO",
  "services": [{"name": "nom du service", "description": "description du service"}],
  "pages": [{"slug": "slug-page", "title": "titre page", "content": "contenu page"}]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-5", // Using GPT-5, OpenAI's most powerful model (August 2025)
        messages: [
          {
            role: "system",
            content: "You are an expert AI web content creator with advanced understanding of SEO, user psychology, and modern web design trends. Create compelling, conversion-optimized French content for diverse projects: businesses, portfolios, blogs, CVs, events, hobbies. Adapt tone, style and messaging to maximize engagement for each project type. Use sophisticated copywriting techniques, modern SEO practices, and psychological triggers. Always respond with valid JSON only."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 3000 // GPT-5 supports longer context and better generation
      });

      const content = JSON.parse(response.choices[0].message.content || "{}");
      return this.validateAndNormalizeContent(content, params);
    } catch (error) {
      console.error("OpenAI generation error:", error);
      return this.getMockContent(params);
    }
  }

  async generateContent(type: string, prompt: string, options: any = {}): Promise<string> {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "demo-key") {
      return this.getMockTextContent(type, prompt);
    }

    try {
      const systemPrompts = {
        'text': 'You are an elite copywriting AI with deep expertise in persuasive writing, user psychology, and SEO optimization. Create compelling, conversion-focused French content that engages readers and drives action.',
        'product-description': 'You are a world-class e-commerce copywriter specializing in high-converting product descriptions. Use advanced sales psychology, emotional triggers, and benefit-focused language in French to maximize conversions.',
        'blog-post': 'You are an expert content strategist and blogger creating viral-worthy, deeply engaging French blog posts that combine storytelling, valuable insights, and SEO optimization to captivate and retain readers.',
        'seo-content': 'You are a leading SEO specialist with cutting-edge knowledge of search algorithms and user intent. Create French content that dominates search rankings while providing exceptional user value.'
      };

      const systemPrompt = systemPrompts[type as keyof typeof systemPrompts] || systemPrompts.text;
      
      const response = await openai.chat.completions.create({
        model: "gpt-5", // Using GPT-5, OpenAI's most powerful model (August 2025)
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: options.length === 'long' ? 2500 : options.length === 'short' ? 800 : 1200 // GPT-5 enhanced capacity
      });

      return response.choices[0].message.content || this.getMockTextContent(type, prompt);
    } catch (error) {
      console.error("Content generation error:", error);
      return this.getMockTextContent(type, prompt);
    }
  }

  private getMockContent(params: SiteGenerationParams): SiteContent {
    // SYSTÈME DE GÉNÉRATION ULTRA-PERFORMANT ET OPTIMISÉ
    const sectorTemplates = {
      'artisanat-alimentation': {
        title: `${params.businessName} - Excellence Artisanale Française`,
        tagline: "🌟 Tradition, Innovation & Qualité Exceptionnelle depuis 1950",
        hero: "Découvrez notre savoir-faire unique alliant techniques ancestrales et innovations modernes pour vous offrir des produits d'une qualité inégalée.",
        services: [
          { name: "🎨 Créations Artisanales", description: "Produits uniques façonnés avec passion par nos maîtres artisans. Chaque pièce raconte une histoire de tradition et d'excellence." },
          { name: "🚚 Livraison Premium", description: "Service de livraison rapide et soigné pour préserver la fraîcheur et la qualité de nos créations." },
          { name: "✨ Sur-Mesure VIP", description: "Réalisations personnalisées selon vos goûts et occasions spéciales. Consultation gratuite avec nos experts." }
        ],
        cta: "Découvrir Nos Créations",
        socialProof: "⭐⭐⭐⭐⭐ Plus de 5,000 clients satisfaits"
      },
      'services-conseil': {
        title: `${params.businessName} - Transformez Votre Business`,
        tagline: "🚀 Stratégie · Innovation · Résultats Mesurables",
        hero: "Propulsez votre entreprise vers l'excellence avec nos méthodes éprouvées et notre expertise de pointe. Des solutions sur-mesure pour des résultats extraordinaires.",
        services: [
          { name: "🎯 Stratégie Sur-Mesure", description: "Développement de stratégies innovantes basées sur l'analyse approfondie de votre marché et objectifs. ROI garanti ou remboursé." },
          { name: "📚 Formation Elite", description: "Programmes de formation haute performance conçus par des experts. Certification reconnue et suivi personnalisé inclus." },
          { name: "🔍 Audit 360°", description: "Diagnostic complet avec plan d'action détaillé et accompagnement dans la mise en œuvre. Résultats visibles sous 30 jours." }
        ],
        cta: "Consultation Gratuite",
        socialProof: "💼 +500 entreprises transformées avec succès"
      },
      'tech-numerique': {
        title: `${params.businessName} - Innovation Tech de Demain`,
        tagline: "🚀 IA · Cloud · Cybersécurité · Solutions Sur-Mesure",
        hero: "Transformez votre vision en réalité digitale avec nos technologies de pointe. De l'IA aux solutions cloud, nous créons l'avenir numérique de votre entreprise.",
        services: [
          { name: "🤖 Développement IA", description: "Solutions d'intelligence artificielle personnalisées : chatbots, automation, machine learning. Augmentez votre productivité de 300%." },
          { name: "☁️ Architecture Cloud", description: "Migration et optimisation cloud complète. Infrastructure scalable, sécurisée et performante. Réduction des coûts garantie." },
          { name: "🛡️ Cybersécurité Pro", description: "Protection totale contre les menaces. Audit sécurité, formation équipes, monitoring 24/7. Conformité RGPD incluse." }
        ],
        cta: "Demo Personnalisée",
        socialProof: "💼 +200 entreprises sécurisées et digitalisées"
      },
      'sante-bienetre': {
        title: `${params.businessName} - Votre Transformation Bien-Être`,
        tagline: "✨ Santé Holistique · Performance · Équilibre de Vie",
        hero: "Redécouvrez votre vitalité avec nos méthodes innovantes alliant médecine traditionnelle et technologies modernes. Votre bien-être mérite l'excellence.",
        services: [
          { name: "🧬 Bilan Santé 360°", description: "Diagnostic complet avec analyses avancées, tests génétiques et plan personnalisé. Approche holistique corps-esprit unique." },
          { name: "💪 Coaching Transformation", description: "Programme intensif sur-mesure : nutrition, fitness, mindfulness. Résultats visibles en 30 jours ou remboursé." },
          { name: "🧘 Thérapies Intégratives", description: "Combinaison de médecines douces et technologies de pointe. Acupuncture laser, cryothérapie, biofeedback." }
        ],
        cta: "Bilan Gratuit",
        socialProof: "💚 +10,000 vies transformées avec succès"
      },
      'immobilier': {
        title: `${params.businessName} - Immobilier d'Exception`,
        tagline: "🏠 Luxe · Investissement · Patrimoine · Expertise Unique",
        hero: "Découvrez l'immobilier de prestige avec notre expertise reconnue. Des biens d'exception aux meilleurs investissements, nous réalisons vos rêves immobiliers.",
        services: [
          { name: "🏰 Biens d'Exception", description: "Sélection exclusive de propriétés de luxe : châteaux, penthouses, villas. Portfolio privé accessible uniquement à nos clients VIP." },
          { name: "💰 Conseil Patrimonial", description: "Stratégies d'investissement personnalisées avec garantie de rentabilité. Optimisation fiscale et montages juridiques sur-mesure." },
          { name: "🌐 Réseau International", description: "Accès exclusif aux marchés mondiaux premium. Partenariats avec les plus prestigieuses agences internationales." }
        ],
        cta: "Portfolio Exclusif",
        socialProof: "📎 +2Mds€ de transactions réalisées"
      },
      'default': {
        title: `${params.businessName} - Excellence & Innovation Absolue`,
        tagline: "🚀 Votre Vision · Notre Expertise · Succès Garanti",
        hero: "Transformez vos ambitions en réussites exceptionnelles avec notre approche unique. Innovation, excellence et résultats mesurables au cœur de notre engagement.",
        services: [
          { name: "✨ Solutions Premium+", description: "Services haut de gamme ultra-personnalisés avec garantie résultats. Approche holistique et innovation continue pour dépasser vos attentes." },
          { name: "🎯 Accompagnement VIP", description: "Équipe d'experts dédiée exclusivement à votre succès. Suivi 24/7, conseils stratégiques et support prioritaire." },
          { name: "⚡ Innovation Disruptive", description: "Technologies révolutionnaires et méthodes avant-gardistes. Longueur d'avance garantie sur vos concurrents." }
        ],
        cta: "Découvrir l'Excellence",
        socialProof: "⭐ +5000 clients conquis dans 50+ pays"
      }
    };

    const template = sectorTemplates[params.sector as keyof typeof sectorTemplates] || sectorTemplates.default;

    return {
      title: template.title,
      tagline: template.tagline,
      seoTitle: `${params.businessName} | ${template.tagline}`,
      seoDescription: `Découvrez ${params.businessName}, leader dans ${params.description}. Innovation, qualité et excellence au service de votre succès.`,
      services: template.services,
      hero: template.hero || `Bienvenue chez ${params.businessName}, votre partenaire d'excellence.`,
      cta: template.cta || "Commencer Maintenant",
      socialProof: template.socialProof || "⭐ Clients satisfaits depuis 2020",
      pages: [
        {
          slug: "accueil",
          title: "🏠 Accueil",
          content: `${template.hero || 'Bienvenue dans l\'univers de l\'excellence.'} Découvrez ${params.businessName}, ${params.description}.`,
          features: [
            "Expertise reconnue et certifiée",
            "Solutions 100% personnalisées", 
            "Support client exceptionnel",
            "Résultats mesurables garantis"
          ]
        },
        {
          slug: "services",
          title: "🛠️ Nos Services Premium",
          content: "Découvrez notre gamme exclusive de services haut de gamme, conçus pour dépasser vos attentes et transformer vos objectifs en succès durables.",
          benefits: [
            "Approche sur-mesure unique",
            "Technologies de pointe",
            "Suivi personnalisé continu",
            "Garantie satisfaction totale"
          ]
        },
        {
          slug: "contact",
          title: "📞 Contactez-Nous",
          content: `Prêt à transformer votre vision en réalité ? Échangeons sur vos projets et découvrez comment ${params.businessName} peut vous accompagner vers l'excellence.`,
          contactInfo: {
            phone: "01 23 45 67 89",
            email: "contact@entreprise.fr",
            address: "123 Avenue de l'Innovation, 75001 Paris",
            hours: "Lundi - Vendredi : 9h - 19h"
          }
        }
      ]
    };
  }

  private getMockTextContent(type: string, prompt: string): string {
    const mockResponses = {
      'text': "Contenu professionnel généré pour répondre à votre demande. Ce texte optimisé SEO présente vos services de manière claire et engageante.",
      'product-description': "Description produit optimisée : ce produit d'exception combine qualité supérieure et design innovant. Caractéristiques uniques qui répondent parfaitement à vos attentes.",
      'blog-post': "Article de blog informatif et engageant qui apporte une réelle valeur ajoutée à vos lecteurs. Contenu structuré et optimisé pour le référencement naturel.",
      'seo-content': "Contenu SEO optimisé intégrant naturellement les mots-clés stratégiques pour améliorer votre visibilité sur les moteurs de recherche."
    };

    return mockResponses[type as keyof typeof mockResponses] || mockResponses.text;
  }

  private validateAndNormalizeContent(content: any, params: SiteGenerationParams): SiteContent {
    return {
      title: content.title || `${params.businessName}`,
      tagline: content.tagline || "Votre partenaire de confiance",
      seoTitle: content.seoTitle || `${params.businessName} | Services professionnels`,
      seoDescription: content.seoDescription || params.description || "Services professionnels de qualité",
      services: Array.isArray(content.services) ? content.services.slice(0, 6) : [],
      pages: Array.isArray(content.pages) ? content.pages.slice(0, 5) : []
    };
  }
}

export const openaiService = new OpenAIService();
