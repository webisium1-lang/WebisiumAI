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
      const prompt = `Créez le contenu complet d'un site web pour une entreprise avec les informations suivantes:
      
Nom de l'entreprise: ${params.businessName}
Secteur: ${params.sector}
Description: ${params.description}
Palette de couleurs: ${params.colorPalette}

Générez un contenu professionnel et optimisé SEO en français incluant:
- Un titre principal accrocheur
- Un slogan/tagline
- Un titre SEO optimisé
- Une meta description SEO
- Au moins 3 services/produits principaux
- 3 pages principales (accueil, services, contact)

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
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "You are a professional web content creator specializing in SEO-optimized French content for businesses. Always respond with valid JSON only."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 2000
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
        'text': 'You are a professional copywriter creating engaging, SEO-optimized content in French.',
        'product-description': 'You are an expert e-commerce copywriter creating compelling product descriptions in French that drive sales.',
        'blog-post': 'You are a professional blogger writing informative and engaging blog posts in French.',
        'seo-content': 'You are an SEO specialist creating optimized content in French for better search rankings.'
      };

      const systemPrompt = systemPrompts[type as keyof typeof systemPrompts] || systemPrompts.text;
      
      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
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
        max_tokens: options.length === 'long' ? 1500 : options.length === 'short' ? 500 : 800
      });

      return response.choices[0].message.content || this.getMockTextContent(type, prompt);
    } catch (error) {
      console.error("Content generation error:", error);
      return this.getMockTextContent(type, prompt);
    }
  }

  private getMockContent(params: SiteGenerationParams): SiteContent {
    const sectorTemplates = {
      'artisanat-alimentation': {
        title: `${params.businessName} - Artisan de qualité`,
        tagline: "Savoir-faire traditionnel et produits d'exception",
        services: [
          { name: "Produits artisanaux", description: "Créations uniques faites main avec passion et expertise." },
          { name: "Vente directe", description: "Achat direct producteur pour une fraîcheur garantie." },
          { name: "Commandes personnalisées", description: "Réalisations sur mesure selon vos envies." }
        ]
      },
      'services-conseil': {
        title: `${params.businessName} - Expertise & Conseil`,
        tagline: "Votre partenaire pour la réussite de vos projets",
        services: [
          { name: "Conseil stratégique", description: "Accompagnement personnalisé pour optimiser votre activité." },
          { name: "Formation", description: "Montée en compétences adaptée à vos besoins." },
          { name: "Audit", description: "Analyse complète et recommandations d'amélioration." }
        ]
      },
      'default': {
        title: `${params.businessName} - Innovation & Excellence`,
        tagline: "Votre vision, notre expertise",
        services: [
          { name: "Services premium", description: "Solutions haut de gamme adaptées à vos besoins." },
          { name: "Support dédié", description: "Accompagnement personnalisé tout au long de votre projet." },
          { name: "Innovation", description: "Technologies de pointe pour des résultats exceptionnels." }
        ]
      }
    };

    const template = sectorTemplates[params.sector as keyof typeof sectorTemplates] || sectorTemplates.default;

    return {
      title: template.title,
      tagline: template.tagline,
      seoTitle: `${params.businessName} | ${template.tagline}`,
      seoDescription: `Découvrez ${params.businessName}, ${params.description}. ${template.tagline}.`,
      services: template.services,
      pages: [
        {
          slug: "accueil",
          title: "Accueil",
          content: `Bienvenue chez ${params.businessName}. ${params.description}`
        },
        {
          slug: "services",
          title: "Nos Services",
          content: "Découvrez notre gamme complète de services professionnels."
        },
        {
          slug: "contact",
          title: "Contact",
          content: `Contactez ${params.businessName} pour plus d'informations sur nos services.`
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
