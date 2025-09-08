import Stripe from "stripe";
import { storage } from "../storage";
import { stripeAutomation } from "./stripe-automation";

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('STRIPE_SECRET_KEY not found, using test key. Set STRIPE_SECRET_KEY for production.');
}

// Log environment variable status for debugging
console.log('Stripe configuration:', {
  hasSecretKey: !!process.env.STRIPE_SECRET_KEY,
  hasWebhookSecret: !!process.env.STRIPE_WEBHOOK_SECRET,
  hasPriceIds: {
    classic: !!process.env.STRIPE_PRICE_CLASSIC,
    medium: !!process.env.STRIPE_PRICE_MEDIUM,
    big: !!process.env.STRIPE_PRICE_BIG
  }
});

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_demo");

interface PlanConfig {
  name: string;
  priceMonthly: number;
  stripeProductId?: string;
  stripePriceId?: string;
}

const PLANS: Record<string, PlanConfig> = {
  classic: {
    name: "Classic",
    priceMonthly: 12,
    stripePriceId: process.env.STRIPE_PRICE_CLASSIC,
  },
  medium: {
    name: "Medium", 
    priceMonthly: 29,
    stripePriceId: process.env.STRIPE_PRICE_MEDIUM,
  },
  big: {
    name: "Big",
    priceMonthly: 69,
    stripePriceId: process.env.STRIPE_PRICE_BIG,
  }
};

// Helper function to get price ID with fallback to automation
async function getPriceIdForPlan(planId: string): Promise<string | null> {
  const plan = PLANS[planId];
  if (!plan) return null;
  
  // First try environment variable, then automation service
  return plan.stripePriceId || stripeAutomation.getPriceId(planId as 'classic' | 'medium' | 'big');
}

class StripeService {
  async createSubscription(userId: string, planId: string) {
    const user = await storage.getUser(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const plan = PLANS[planId];
    if (!plan) {
      throw new Error("Invalid plan");
    }

    try {
      // If user already has a Stripe subscription, retrieve it
      if (user.stripeSubscriptionId) {
        const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
        if (subscription.status === 'active') {
          const invoice = await stripe.invoices.retrieve(subscription.latest_invoice as string);
          return {
            subscriptionId: subscription.id,
            clientSecret: (invoice as any).payment_intent?.client_secret,
            status: 'active'
          };
        }
      }

      // Create or get Stripe customer
      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email || undefined,
          name: user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : undefined,
          metadata: { userId }
        });
        customerId = customer.id;
        await storage.updateUserStripeInfo(userId, customerId);
      }

      // Create subscription
      const subscriptionData: Stripe.SubscriptionCreateParams = {
        customer: customerId,
        payment_behavior: 'default_incomplete',
        expand: ['latest_invoice.payment_intent'],
      };

      // Get price ID from automation or environment
      const priceId = await getPriceIdForPlan(planId);
      
      if (priceId) {
        subscriptionData.items = [{ price: priceId }];
      } else {
        // Last resort: create price on the fly
        console.warn(`No price ID found for ${planId}, creating on-the-fly`);
        const price = await stripe.prices.create({
          unit_amount: plan.priceMonthly * 100, // Convert to cents
          currency: 'eur',
          recurring: { interval: 'month' },
          product_data: {
            name: `Webisium ${plan.name}`
          }
        });
        subscriptionData.items = [{ price: price.id }];
      }

      const subscription = await stripe.subscriptions.create(subscriptionData);

      // Update user with subscription info
      await storage.updateUserStripeInfo(userId, customerId, subscription.id);
      await storage.updateUserSubscription(userId, planId, subscription.status);

      const invoice = subscription.latest_invoice as any;
      const paymentIntent = invoice?.payment_intent;

      return {
        subscriptionId: subscription.id,
        clientSecret: paymentIntent?.client_secret,
        status: subscription.status
      };

    } catch (error: any) {
      console.error("Stripe subscription error:", error);
      throw new Error(`Subscription creation failed: ${error.message}`);
    }
  }

  async createPaymentIntent(amount: number, currency: string = 'eur') {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount), // Ensure integer
        currency,
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return paymentIntent;
    } catch (error: any) {
      console.error("Payment intent creation error:", error);
      throw new Error(`Payment intent creation failed: ${error.message}`);
    }
  }

  async handleWebhook(req: any, res: any) {
    const sig = req.headers['stripe-signature'];
    let event: Stripe.Event;

    try {
      if (!process.env.STRIPE_WEBHOOK_SECRET) {
        console.warn("STRIPE_WEBHOOK_SECRET not set, skipping signature verification");
        event = req.body;
      } else {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
      }
    } catch (err: any) {
      console.error(`Webhook signature verification failed:`, err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
      switch (event.type) {
        case 'checkout.session.completed':
          await this.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
          break;
        
        case 'customer.subscription.updated':
          await this.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
          break;
        
        case 'customer.subscription.deleted':
          await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
          break;
          
        case 'invoice.payment_succeeded':
          await this.handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
          break;
          
        case 'invoice.payment_failed':
          await this.handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
          break;

        default:
          console.log(`Unhandled event type ${event.type}`);
      }

      res.json({ received: true });
    } catch (error: any) {
      console.error("Webhook handler error:", error);
      res.status(500).json({ error: error.message });
    }
  }

  private async handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    if (!session.customer) return;

    const customer = await stripe.customers.retrieve(session.customer as string);
    if (!customer || customer.deleted) return;

    const userId = (customer as Stripe.Customer).metadata?.userId;
    if (!userId) return;

    if (session.subscription) {
      const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
      const planId = this.extractPlanFromSubscription(subscription);
      
      await storage.updateUserSubscription(userId, planId, subscription.status);
    }
  }

  private async handleSubscriptionUpdated(subscription: Stripe.Subscription) {
    const customer = await stripe.customers.retrieve(subscription.customer as string);
    if (!customer || customer.deleted) return;

    const userId = (customer as Stripe.Customer).metadata?.userId;
    if (!userId) return;

    const planId = this.extractPlanFromSubscription(subscription);
    await storage.updateUserSubscription(userId, planId, subscription.status);
  }

  private async handleSubscriptionDeleted(subscription: Stripe.Subscription) {
    const customer = await stripe.customers.retrieve(subscription.customer as string);
    if (!customer || customer.deleted) return;

    const userId = (customer as Stripe.Customer).metadata?.userId;
    if (!userId) return;

    await storage.updateUserSubscription(userId, 'none', 'canceled');
  }

  private async handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
    if (!invoice.customer || !(invoice as any).subscription) return;

    const customer = await stripe.customers.retrieve(invoice.customer as string);
    if (!customer || customer.deleted) return;

    const userId = (customer as Stripe.Customer).metadata?.userId;
    if (!userId) return;

    // Create invoice record
    await storage.createInvoice({
      userId,
      subscriptionId: (invoice as any).subscription as string,
      amount: (invoice.amount_paid / 100).toString(),
      currency: invoice.currency,
      status: 'paid',
      invoiceNumber: invoice.number || `INV-${Date.now()}`,
      invoiceDate: new Date(invoice.created * 1000),
      paidAt: new Date(),
      stripeInvoiceId: invoice.id,
    });
  }

  private async handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
    if (!invoice.customer || !(invoice as any).subscription) return;

    const customer = await stripe.customers.retrieve(invoice.customer as string);
    if (!customer || customer.deleted) return;

    const userId = (customer as Stripe.Customer).metadata?.userId;
    if (!userId) return;

    const subscription = await stripe.subscriptions.retrieve((invoice as any).subscription as string);
    const planId = this.extractPlanFromSubscription(subscription);
    
    await storage.updateUserSubscription(userId, planId, 'past_due');
  }

  private extractPlanFromSubscription(subscription: Stripe.Subscription): string {
    const price = subscription.items.data[0]?.price;
    if (!price) return 'none';

    // Try to match with configured price IDs
    for (const [planId, config] of Object.entries(PLANS)) {
      if (config.stripePriceId === price.id) {
        return planId;
      }
    }

    // Fallback: try to extract from product name
    const productName = (price.product as any)?.name || '';
    if (productName.toLowerCase().includes('classic')) return 'classic';
    if (productName.toLowerCase().includes('medium')) return 'medium';
    if (productName.toLowerCase().includes('big')) return 'big';

    return 'none';
  }

  async getBillingPortalUrl(customerId: string, returnUrl: string) {
    try {
      const session = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: returnUrl,
      });
      return session.url;
    } catch (error: any) {
      console.error("Billing portal error:", error);
      throw new Error(`Billing portal creation failed: ${error.message}`);
    }
  }
}

export const stripeService = new StripeService();
