import { ReactNode } from "react";
import { Link } from "wouter";
import { useSubscription } from "@/hooks/useSubscription";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, Zap } from "lucide-react";

interface SubscriptionGuardProps {
  children: ReactNode;
  feature: string;
  showUpgradeCard?: boolean;
}

export function SubscriptionGuard({ 
  children, 
  feature, 
  showUpgradeCard = true 
}: SubscriptionGuardProps) {
  const { canUseAI, currentPlan } = useSubscription();

  if (canUseAI) {
    return <>{children}</>;
  }

  if (!showUpgradeCard) {
    return null;
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
      <CardHeader className="text-center">
        <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <Crown className="w-6 h-6 text-primary" />
        </div>
        <CardTitle className="text-xl">
          {feature} réservé aux abonnés
        </CardTitle>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <p className="text-muted-foreground">
          Débloquez toutes les fonctionnalités IA et créez des sites web professionnels 
          sans limites avec un abonnement Webisium.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6">
          <div className="text-center">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
              <Zap className="w-4 h-4 text-primary" />
            </div>
            <h4 className="font-medium text-sm">Génération IA</h4>
            <p className="text-xs text-muted-foreground">Contenu automatique</p>
          </div>
          <div className="text-center">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
              <Zap className="w-4 h-4 text-primary" />
            </div>
            <h4 className="font-medium text-sm">Chat IA</h4>
            <p className="text-xs text-muted-foreground">Assistant personnel</p>
          </div>
          <div className="text-center">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
              <Zap className="w-4 h-4 text-primary" />
            </div>
            <h4 className="font-medium text-sm">SEO IA</h4>
            <p className="text-xs text-muted-foreground">Optimisation auto</p>
          </div>
        </div>

        <div className="space-y-2">
          <Link href="/subscribe/classic">
            <Button className="w-full" data-testid="upgrade-subscription">
              <Crown className="w-4 h-4 mr-2" />
              Souscrire maintenant
            </Button>
          </Link>
          <p className="text-xs text-muted-foreground">
            Plans à partir de 12€/mois • Annulation à tout moment
          </p>
        </div>
      </CardContent>
    </Card>
  );
}