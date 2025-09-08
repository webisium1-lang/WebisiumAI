import { useAuth } from "@/hooks/useAuth";

export function useSubscription() {
  const { user } = useAuth();

  const hasActiveSubscription = user && 
    user.currentPlan !== "none" && 
    user.subscriptionStatus === "active";

  const canUseAI = !!hasActiveSubscription;

  const subscriptionDetails = {
    currentPlan: user?.currentPlan || "none",
    subscriptionStatus: user?.subscriptionStatus || "inactive",
    hasActiveSubscription,
    canUseAI,
  };

  return subscriptionDetails;
}