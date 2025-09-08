import { stripeSync } from "../scripts/stripe-sync";

interface StripeConfig {
  priceIds: {
    classic: string | null;
    medium: string | null;
    big: string | null;
  };
  lastSync: Date | null;
  autoSyncEnabled: boolean;
}

class StripeAutomation {
  private config: StripeConfig = {
    priceIds: {
      classic: process.env.STRIPE_PRICE_CLASSIC || null,
      medium: process.env.STRIPE_PRICE_MEDIUM || null,
      big: process.env.STRIPE_PRICE_BIG || null,
    },
    lastSync: null,
    autoSyncEnabled: true
  };

  async ensurePricesSync(): Promise<boolean> {
    // Check if all price IDs are configured
    const missingPrices = Object.entries(this.config.priceIds)
      .filter(([_, priceId]) => !priceId)
      .map(([plan, _]) => plan);

    if (missingPrices.length === 0) {
      console.log('✅ All Stripe prices already configured');
      return true;
    }

    if (!this.config.autoSyncEnabled) {
      console.warn('⚠️  Auto-sync disabled, missing price IDs:', missingPrices);
      return false;
    }

    console.log('🔄 Missing Stripe prices, starting auto-sync...', missingPrices);
    
    try {
      const priceIds = await stripeSync.syncAllPlans();
      
      // Update configuration
      this.config.priceIds = {
        classic: priceIds.classic,
        medium: priceIds.medium,
        big: priceIds.big,
      };
      this.config.lastSync = new Date();
      
      console.log('✅ Stripe prices synchronized successfully!');
      return true;
      
    } catch (error) {
      console.error('❌ Failed to sync Stripe prices:', error);
      return false;
    }
  }

  getPriceId(plan: 'classic' | 'medium' | 'big'): string | null {
    return this.config.priceIds[plan];
  }

  getAllPriceIds(): Record<string, string | null> {
    return { ...this.config.priceIds };
  }

  async forceSync(): Promise<boolean> {
    console.log('🔄 Force syncing Stripe prices...');
    return await this.ensurePricesSync();
  }

  getConfig(): StripeConfig {
    return { ...this.config };
  }

  // Scheduled sync - run periodically to ensure prices are up to date
  async scheduledSync() {
    const now = new Date();
    const lastSync = this.config.lastSync;
    
    // Sync once per day maximum
    if (lastSync && (now.getTime() - lastSync.getTime()) < 24 * 60 * 60 * 1000) {
      return;
    }

    console.log('⏰ Running scheduled Stripe sync...');
    await this.ensurePricesSync();
  }
}

export const stripeAutomation = new StripeAutomation();