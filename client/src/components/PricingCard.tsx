import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface PricingCardProps {
  title: string;
  price: string;
  currency: string;
  period: string;
  features: string[];
  buttonText: string;
  buttonVariant?: "default" | "secondary" | "destructive" | "outline";
  onSelect: () => void;
  className?: string;
  popular?: boolean;
  "data-testid"?: string;
}

export default function PricingCard({
  title,
  price,
  currency,
  period,
  features,
  buttonText,
  buttonVariant = "default",
  onSelect,
  className,
  popular = false,
  "data-testid": testId,
}: PricingCardProps) {
  return (
    <Card 
      className={cn(
        "relative border-2 rounded-xl p-8",
        className
      )}
      data-testid={testId}
    >
      {popular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
          Populaire
        </div>
      )}
      
      <CardContent className="p-0">
        <div className="text-center mb-6">
          <h3 className="text-2xl font-bold mb-2" data-testid={`${testId}-title`}>{title}</h3>
          <div className="text-4xl font-bold text-foreground" data-testid={`${testId}-price`}>
            {currency}{price}
            <span className="text-lg text-muted-foreground">{period}</span>
          </div>
        </div>
        
        <ul className="space-y-3 mb-8">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center space-x-3" data-testid={`${testId}-feature-${index}`}>
              <Check className="w-5 h-5 text-chart-2 flex-shrink-0" />
              <span className={index === 0 && feature.includes("Tout") ? "font-medium" : ""}>
                {feature}
              </span>
            </li>
          ))}
        </ul>
        
        <Button
          onClick={onSelect}
          variant={buttonVariant}
          className={cn(
            "w-full py-3 font-semibold",
            buttonVariant === "destructive" && "bg-gradient-to-r from-big to-big-dark text-white hover:opacity-90"
          )}
          data-testid={`${testId}-button`}
        >
          {buttonText}
        </Button>
      </CardContent>
    </Card>
  );
}
