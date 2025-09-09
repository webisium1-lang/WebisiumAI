import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is required');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-08-27.basil",
});

interface PlanConfig {
  id: string;
  name: string;
  description: string;
  price: number; // in euros
  features: string[];
}

const WEBISIUM_PLANS: PlanConfig[] = [
  {
    id: 'classic',
    name: 'Pack Classic',
    description: 'Site vitrine ou portfolio (3 pages) avec IA basique - Parfait pour débuter',
    price: 12,
    features: [
      'Site vitrine ou portfolio (3 pages)',
      'IA basique : titres & slogans personnalisés',
      'Upload logo/photo + choix de thème (3 templates)',
      'Export HTML (.zip) + hébergement monsite.webisium.io',
      'Support email (48h)'
    ]
  },
  {
    id: 'medium', 
    name: 'Pack Medium',
    description: 'Pages illimitées avec IA avancée et blog - Pour les entrepreneurs',
    price: 29,
    features: [
      'Tout Classic, plus :',
      'Pages illimitées',
      'IA avancée : textes longs + SEO personnalisé',
      'Formulaires de contact & galeries photo',
      'Blog personnel/professionnel (gestion articles)',
      'Hébergement + domaine personnalisé (setup guidé)',
      'Support prioritaire (<24h)'
    ]
  },
  {
    id: 'big',
    name: 'Pack Big', 
    description: 'Solution complète avec IA PRO et e-commerce - Pour les professionnels',
    price: 69,
    features: [
      'Tout Medium, plus :',
      'IA PRO : génération complète site/portfolio en 1 clic (textes + images)',
      'Éditeur visual drag & drop illimité',
      'E-commerce complet ou portfolio avancé (paiements Stripe)',
      'Blog avancé avec génération IA + planification',
      'Facturation automatique & gestion professionnelle',
      'Support chat en direct'
    ]
  }
];

class StripeSync {
  async syncAllPlans(): Promise<Record<string, string>> {
    console.log('🔄 Starting Stripe synchronization...');
    
    const priceIds: Record<string, string> = {};
    
    for (const plan of WEBISIUM_PLANS) {
      try {
        const priceId = await this.createOrUpdatePlan(plan);
        priceIds[plan.id] = priceId;
        console.log(`✅ ${plan.name}: ${priceId}`);
      } catch (error) {
        console.error(`❌ Failed to sync ${plan.name}:`, error);
        throw error;
      }
    }
    
    console.log('🎉 Stripe synchronization complete!');
    return priceIds;
  }

  private async createOrUpdatePlan(plan: PlanConfig): Promise<string> {
    // Check if product already exists
    let product = await this.findProductByName(plan.name);
    
    if (!product) {
      // Create new product
      product = await stripe.products.create({
        name: plan.name,
        description: plan.description,
        metadata: {
          plan_id: plan.id,
          source: 'webisium-auto-sync',
          features: plan.features.join('|')
        }
      });
      console.log(`📦 Created product: ${product.name}`);
    } else {
      // Update existing product
      product = await stripe.products.update(product.id, {
        name: plan.name,
        description: plan.description,
        metadata: {
          plan_id: plan.id,
          source: 'webisium-auto-sync',
          features: plan.features.join('|')
        }
      });
      console.log(`📝 Updated product: ${product.name}`);
    }

    // Check if price already exists for this product
    const existingPrice = await this.findPriceForProduct(product.id, plan.price);
    
    if (existingPrice && existingPrice.active) {
      console.log(`💰 Using existing price for ${plan.name}`);
      return existingPrice.id;
    }

    // Create new price
    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: plan.price * 100, // Convert euros to cents
      currency: 'eur',
      recurring: {
        interval: 'month'
      },
      metadata: {
        plan_id: plan.id,
        source: 'webisium-auto-sync'
      }
    });

    console.log(`💰 Created price for ${plan.name}: €${plan.price}/month`);
    return price.id;
  }

  private async findProductByName(name: string): Promise<Stripe.Product | null> {
    const products = await stripe.products.list({
      limit: 100,
      active: true
    });

    return products.data.find(p => p.name === name) || null;
  }

  private async findPriceForProduct(productId: string, expectedAmount: number): Promise<Stripe.Price | null> {
    const prices = await stripe.prices.list({
      product: productId,
      active: true,
      type: 'recurring'
    });

    return prices.data.find(p => 
      p.unit_amount === expectedAmount * 100 && 
      p.recurring?.interval === 'month'
    ) || null;
  }

  async displayPlansInfo() {
    console.log('\n📋 Webisium Subscription Plans:');
    console.log('================================');
    
    for (const plan of WEBISIUM_PLANS) {
      console.log(`\n🎯 ${plan.name} - €${plan.price}/mois`);
      console.log(`   ${plan.description}`);
      console.log('   Fonctionnalités:');
      plan.features.forEach(feature => {
        console.log(`   • ${feature}`);
      });
    }
    console.log('\n================================\n');
  }
}

// Export for use in other files
export const stripeSync = new StripeSync();

// CLI execution
if (import.meta.url === `file://${process.argv[1]}`) {
  const main = async () => {
    try {
      await stripeSync.displayPlansInfo();
      const priceIds = await stripeSync.syncAllPlans();
      
      console.log('\n🔧 Environment variables to set:');
      console.log('===============================');
      Object.entries(priceIds).forEach(([planId, priceId]) => {
        console.log(`STRIPE_PRICE_${planId.toUpperCase()}=${priceId}`);
      });
      
    } catch (error) {
      console.error('❌ Synchronization failed:', error);
      process.exit(1);
    }
  };
  
  main();
}