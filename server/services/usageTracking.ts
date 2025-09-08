import { storage } from "../storage";

export interface UsageAction {
  userId: string;
  action: 'ai_generation' | 'site_created' | 'page_created' | 'blog_post_created' | 'product_created' | 'chat_interaction';
  feature?: string;
  metadata?: Record<string, any>;
}

export class UsageTrackingService {
  async trackAction(action: UsageAction) {
    try {
      await storage.trackUserAction(action.userId, action.action, action.feature);
    } catch (error) {
      console.error('Failed to track usage:', error);
      // Don't throw - usage tracking should not block user actions
    }
  }

  async getUserUsageStats(userId: string) {
    try {
      const user = await storage.getUser(userId);
      if (!user) return null;

      return {
        aiGenerationsUsed: user.aiGenerationsUsed || 0,
        sitesCreated: user.sitesCreated || 0,
        pagesCreated: user.pagesCreated || 0,
        blogPostsCreated: user.blogPostsCreated || 0,
        productsCreated: user.productsCreated || 0,
        chatInteractions: user.chatInteractions || 0,
        featuresUsed: user.featuresUsed || [],
        lastActiveAt: user.lastActiveAt,
        currentPlan: user.currentPlan
      };
    } catch (error) {
      console.error('Failed to get usage stats:', error);
      return null;
    }
  }

  generateUpgradeRecommendations(userId: string, usageStats: any) {
    const recommendations = [];

    // Heavy AI usage → Classic or Medium
    if (usageStats.aiGenerationsUsed >= 10 && usageStats.currentPlan === 'none') {
      recommendations.push({
        type: 'plan_upgrade',
        targetPlan: 'classic',
        reason: 'heavy_ai_usage',
        message: 'Vous utilisez beaucoup l\'IA ! Le pack Classic vous donne accès illimité à la génération de contenu.',
        priority: 'high',
        action: 'Passer au pack Classic',
        savings: 'Plus de limites sur les générations IA'
      });
    }

    // Multiple sites → Medium
    if (usageStats.sitesCreated >= 2 && usageStats.currentPlan !== 'medium' && usageStats.currentPlan !== 'big') {
      recommendations.push({
        type: 'plan_upgrade',
        targetPlan: 'medium',
        reason: 'multiple_sites',
        message: 'Vous créez plusieurs sites ! Le pack Medium offre des pages illimitées et des fonctionnalités avancées.',
        priority: 'high',
        action: 'Passer au pack Medium',
        savings: 'Pages illimitées + blog + domaine personnalisé'
      });
    }

    // Blog activity → Medium
    if (usageStats.blogPostsCreated >= 3 && usageStats.currentPlan === 'classic') {
      recommendations.push({
        type: 'plan_upgrade',
        targetPlan: 'medium',
        reason: 'blog_activity',
        message: 'Vous publiez régulièrement ! Le pack Medium inclut des outils de blog avancés.',
        priority: 'medium',
        action: 'Upgrader vers Medium',
        savings: 'Gestion avancée du blog + SEO personnalisé'
      });
    }

    // E-commerce activity → Big
    if (usageStats.productsCreated >= 5 && usageStats.currentPlan !== 'big') {
      recommendations.push({
        type: 'plan_upgrade',
        targetPlan: 'big',
        reason: 'ecommerce_activity',
        message: 'Votre boutique grandit ! Le pack Big offre un e-commerce complet avec paiements Stripe.',
        priority: 'high',
        action: 'Passer au pack Big',
        savings: 'E-commerce complet + facturation automatique'
      });
    }

    // High engagement → Upsell features
    if (usageStats.chatInteractions >= 20 && usageStats.currentPlan === 'classic') {
      recommendations.push({
        type: 'feature_highlight',
        targetPlan: 'medium',
        reason: 'high_engagement',
        message: 'Vous êtes très actif ! Découvrez l\'IA avancée et les textes longs du pack Medium.',
        priority: 'medium',
        action: 'Explorer Medium',
        savings: 'IA plus puissante + SEO personnalisé'
      });
    }

    // Sort by priority
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    return recommendations.sort((a, b) => 
      (priorityOrder[b.priority as keyof typeof priorityOrder] || 0) - 
      (priorityOrder[a.priority as keyof typeof priorityOrder] || 0)
    ).slice(0, 2); // Return top 2 recommendations
  }

  async getPersonalizedRecommendations(userId: string) {
    const usageStats = await this.getUserUsageStats(userId);
    if (!usageStats) return [];

    return this.generateUpgradeRecommendations(userId, usageStats);
  }
}

export const usageTracker = new UsageTrackingService();