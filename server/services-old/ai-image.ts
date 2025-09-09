import OpenAI from "openai";
import { storage } from "../storage";

interface ImageGenerationOptions {
  prompt: string;
  userId: string;
  siteId?: string;
  style?: 'realistic' | 'artistic' | 'cartoon' | 'photo' | 'digital_art';
  dimensions?: '1024x1024' | '1024x1792' | '1792x1024';
  quality?: 'standard' | 'hd';
}

interface TokenLimits {
  classic: number;
  medium: number;
  big: number | 'unlimited';
}

const TOKEN_LIMITS: TokenLimits = {
  classic: 10,
  medium: 50,
  big: 'unlimited'
};

export class AIImageService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({ 
      apiKey: process.env.OPENAI_API_KEY 
    });
  }

  /**
   * Génère une image IA avec DALL-E et gère les tokens
   */
  async generateImage(options: ImageGenerationOptions) {
    const { prompt, userId, siteId, style = 'realistic', dimensions = '1024x1024', quality = 'standard' } = options;

    // Vérifier les tokens utilisateur
    const user = await storage.getUser(userId);
    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }

    // Vérifier les limites de tokens
    const canGenerate = await this.checkTokenAvailability(user);
    if (!canGenerate) {
      const planTokens = this.getTokenLimitForPlan(user.currentPlan || 'classic');
      throw new Error(`Limite de génération atteinte pour le plan ${user.currentPlan || 'classic'}. Limite: ${planTokens} tokens par mois.`);
    }

    try {
      // Optimiser le prompt selon le style demandé
      const optimizedPrompt = this.optimizePrompt(prompt, style);
      
      // Générer l'image avec DALL-E 3
      const response = await this.openai.images.generate({
        model: "dall-e-3",
        prompt: optimizedPrompt,
        n: 1,
        size: dimensions,
        quality: quality,
        response_format: "url",
      });

      if (!response.data || response.data.length === 0) {
        throw new Error('Aucune image générée par OpenAI');
      }
      
      const imageUrl = response.data[0]?.url;
      if (!imageUrl) {
        throw new Error('URL d\'image manquante dans la réponse OpenAI');
      }

      // Sauvegarder l'image dans la base de données
      const generatedImage = await storage.saveGeneratedImage({
        userId,
        siteId: siteId || null,
        prompt: optimizedPrompt,
        imageUrl,
        imageStyle: style,
        dimensions,
        model: 'dall-e-3',
        tokensUsed: 1,
        isUsedInSite: !!siteId
      });

      // Mettre à jour les tokens utilisés
      await this.updateUserTokens(userId);

      return {
        id: generatedImage.id,
        imageUrl,
        prompt: optimizedPrompt,
        style,
        dimensions,
        tokensUsed: 1,
        remainingTokens: await this.getRemainingTokens(userId)
      };

    } catch (error: any) {
      // Gestion d'erreurs spécifiques OpenAI
      if (error.code === 'content_policy_violation') {
        throw new Error('Le contenu de votre prompt viole les politiques d\'OpenAI. Veuillez modifier votre description.');
      }
      
      if (error.code === 'rate_limit_exceeded') {
        throw new Error('Limite de taux atteinte. Veuillez réessayer dans quelques instants.');
      }

      throw new Error(`Erreur de génération: ${error.message}`);
    }
  }

  /**
   * Optimise le prompt selon le style demandé
   */
  private optimizePrompt(prompt: string, style: string): string {
    const stylePrompts = {
      realistic: "hyperrealistic, detailed, professional photography",
      artistic: "artistic illustration, creative, expressive, fine art style",
      cartoon: "cartoon style, animated, colorful, friendly",
      photo: "photographic style, natural lighting, high resolution",
      digital_art: "digital art, modern, clean, contemporary design"
    };

    const styleAddition = stylePrompts[style as keyof typeof stylePrompts] || stylePrompts.realistic;
    return `${prompt}, ${styleAddition}`;
  }

  /**
   * Vérifie si l'utilisateur peut générer une image
   */
  async checkTokenAvailability(user: any): Promise<boolean> {
    const plan = user.currentPlan || 'classic';
    
    // Plan Big = illimité
    if (plan === 'big') {
      return true;
    }

    // Vérifier les tokens mensuels
    const now = new Date();
    const lastReset = user.lastImageTokenReset ? new Date(user.lastImageTokenReset) : new Date(0);
    
    // Reset mensuel des tokens
    if (now.getMonth() !== lastReset.getMonth() || now.getFullYear() !== lastReset.getFullYear()) {
      await storage.resetUserImageTokens(user.id);
      return true;
    }

    const tokensUsed = user.imageTokensUsed || 0;
    const tokenLimit = this.getTokenLimitForPlan(plan);
    
    return tokensUsed < tokenLimit;
  }

  /**
   * Met à jour les tokens utilisés par l'utilisateur
   */
  async updateUserTokens(userId: string): Promise<void> {
    await storage.incrementUserImageTokens(userId, 1);
  }

  /**
   * Récupère les tokens restants pour un utilisateur
   */
  async getRemainingTokens(userId: string): Promise<number | 'unlimited'> {
    const user = await storage.getUser(userId);
    if (!user) return 0;

    const plan = user.currentPlan || 'classic';
    
    if (plan === 'big') {
      return 'unlimited';
    }

    const tokenLimit = this.getTokenLimitForPlan(plan);
    const tokensUsed = user.imageTokensUsed || 0;
    
    return Math.max(0, tokenLimit - tokensUsed);
  }

  /**
   * Récupère la limite de tokens pour un plan
   */
  private getTokenLimitForPlan(plan: string): number {
    switch (plan) {
      case 'classic': return TOKEN_LIMITS.classic;
      case 'medium': return TOKEN_LIMITS.medium;
      case 'big': return 999999; // Pratiquement illimité
      default: return TOKEN_LIMITS.classic;
    }
  }

  /**
   * Récupère les statistiques de génération d'images pour un utilisateur
   */
  async getUserImageStats(userId: string) {
    const user = await storage.getUser(userId);
    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }

    const images = await storage.getUserGeneratedImages(userId);
    const remainingTokens = await this.getRemainingTokens(userId);
    const tokenLimit = this.getTokenLimitForPlan(user.currentPlan || 'classic');

    return {
      totalImagesGenerated: images.length,
      tokensUsed: user.imageTokensUsed || 0,
      remainingTokens,
      tokenLimit: user.currentPlan === 'big' ? 'unlimited' : tokenLimit,
      currentPlan: user.currentPlan || 'classic',
      lastReset: user.lastImageTokenReset,
      recentImages: images.slice(0, 10) // 10 dernières images
    };
  }

  /**
   * Supprime une image générée
   */
  async deleteGeneratedImage(imageId: string, userId: string): Promise<void> {
    const image = await storage.getGeneratedImageById(imageId);
    
    if (!image || image.userId !== userId) {
      throw new Error('Image non trouvée ou accès non autorisé');
    }

    await storage.deleteGeneratedImage(imageId);
  }

  /**
   * Marque une image comme utilisée dans un site
   */
  async markImageAsUsed(imageId: string, siteId: string, userId: string): Promise<void> {
    const image = await storage.getGeneratedImageById(imageId);
    
    if (!image || image.userId !== userId) {
      throw new Error('Image non trouvée ou accès non autorisé');
    }

    await storage.updateGeneratedImage(imageId, {
      siteId,
      isUsedInSite: true
    });
  }
}

export const aiImageService = new AIImageService();