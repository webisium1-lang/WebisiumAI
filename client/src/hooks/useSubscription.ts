import { useAuth } from "@/hooks/useAuth";

export function useSubscription() {
  const { user } = useAuth();

  const currentPlan = user?.currentPlan || "none";
  const subscriptionStatus = user?.subscriptionStatus || "inactive";
  
  const hasActiveSubscription = user && 
    currentPlan !== "none" && 
    subscriptionStatus === "active";

  // Plan-specific capabilities
  const isClassic = currentPlan === "classic" && subscriptionStatus === "active";
  const isMedium = currentPlan === "medium" && subscriptionStatus === "active"; 
  const isBig = currentPlan === "big" && subscriptionStatus === "active";
  
  // Free trial support
  const hasFreeUsages = (user?.freeUsagesLeft || 0) > 0;
  const canUseFreeAI = !hasActiveSubscription && hasFreeUsages; // Essai gratuit
  
  // AI capabilities by plan
  const canUseBasicAI = isClassic || isMedium || isBig || canUseFreeAI; // Titres & slogans + essai gratuit
  const canUseAdvancedAI = isMedium || isBig; // Textes longs & SEO
  const canUseProAI = isBig; // Génération complète site + images
  const canUseAI = hasActiveSubscription || canUseFreeAI;
  
  // Feature capabilities
  const maxPages = isClassic ? 3 : (isMedium || isBig) ? -1 : 0; // -1 = unlimited
  const canUseBlog = isMedium || isBig;
  const canUseAdvancedBlog = isBig;
  const canUseEcommerce = isBig;
  const canUseDragDrop = isBig;
  const canUseCustomDomain = isMedium || isBig;
  const canUseContactForms = isMedium || isBig;
  const canUseGallery = isMedium || isBig;
  const maxTemplates = isClassic ? 3 : -1; // -1 = unlimited
  
  const subscriptionDetails = {
    currentPlan,
    subscriptionStatus,
    hasActiveSubscription,
    isClassic,
    isMedium,
    isBig,
    canUseAI,
    canUseBasicAI,
    canUseAdvancedAI,
    canUseProAI,
    maxPages,
    canUseBlog,
    canUseAdvancedBlog,
    canUseEcommerce,
    canUseDragDrop,
    canUseCustomDomain,
    canUseContactForms,
    canUseGallery,
    maxTemplates,
    freeUsagesLeft: user?.freeUsagesLeft || 0,
    canUseFreeAI,
    hasFreeUsages,
  };

  return subscriptionDetails;
}