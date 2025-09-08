import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import PricingCard from "./PricingCard";

interface PricingCardWithAuthProps {
  title: string;
  price: string;
  currency: string;
  period: string;
  features: string[];
  buttonText: string;
  buttonVariant?: "default" | "secondary" | "destructive" | "outline";
  className?: string;
  popular?: boolean;
  "data-testid"?: string;
  planId: string;
  onAuthRequired: () => void;
}

export default function PricingCardWithAuth({
  planId,
  onAuthRequired,
  ...props
}: PricingCardWithAuthProps) {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const handleSelect = () => {
    if (isAuthenticated) {
      // Redirect to subscription page
      setLocation(`/subscribe/${planId}`);
    } else {
      // Show auth modal
      onAuthRequired();
    }
  };

  return <PricingCard {...props} onSelect={handleSelect} />;
}