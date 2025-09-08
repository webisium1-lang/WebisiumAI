import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowUp, Crown, Star, Zap, TrendingUp, X } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";

interface Recommendation {
  type: 'plan_upgrade' | 'feature_highlight';
  targetPlan: 'classic' | 'medium' | 'big';
  reason: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
  action: string;
  savings: string;
}

interface UpgradeRecommendationProps {
  recommendation: Recommendation;
  onDismiss?: () => void;
}

export function UpgradeRecommendation({ recommendation, onDismiss }: UpgradeRecommendationProps) {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  const handleDismiss = () => {
    setIsDismissed(true);
    onDismiss?.();
  };

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'classic': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'medium': return 'text-green-600 bg-green-50 border-green-200';
      case 'big': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-primary bg-primary/5 border-primary/20';
    }
  };

  const getPlanPrice = (plan: string) => {
    switch (plan) {
      case 'classic': return '12€';
      case 'medium': return '29€';
      case 'big': return '69€';
      default: return '';
    }
  };

  const getPriorityIcon = () => {
    switch (recommendation.priority) {
      case 'high': return <Star className="w-4 h-4" />;
      case 'medium': return <TrendingUp className="w-4 h-4" />;
      default: return <ArrowUp className="w-4 h-4" />;
    }
  };

  const getPriorityColor = () => {
    switch (recommendation.priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default: return 'bg-blue-100 text-blue-800 border-blue-300';
    }
  };

  return (
    <Card className={`relative border-l-4 ${getPlanColor(recommendation.targetPlan)} bg-gradient-to-r from-primary/5 to-transparent`}>
      {onDismiss && (
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-2 right-2 h-6 w-6 p-0"
          onClick={handleDismiss}
          data-testid="dismiss-recommendation"
        >
          <X className="w-3 h-3" />
        </Button>
      )}
      
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className={getPriorityColor()}>
              {getPriorityIcon()}
              <span className="ml-1 text-xs capitalize">{recommendation.priority}</span>
            </Badge>
            <Badge variant="outline" className={`${getPlanColor(recommendation.targetPlan)} text-xs`}>
              Pack {recommendation.targetPlan} - {getPlanPrice(recommendation.targetPlan)}/mois
            </Badge>
          </div>
        </div>
        <CardTitle className="text-lg flex items-center gap-2">
          <Crown className="w-5 h-5 text-primary" />
          {recommendation.message}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="bg-muted/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Zap className="w-4 h-4" />
            <span className="font-medium">Avantages inclus :</span>
          </div>
          <p className="text-sm">{recommendation.savings}</p>
        </div>
        
        <div className="flex gap-2">
          <Link href={`/subscribe/${recommendation.targetPlan}`} className="flex-1">
            <Button className="w-full" size="sm" data-testid={`upgrade-to-${recommendation.targetPlan}`}>
              <Crown className="w-4 h-4 mr-2" />
              {recommendation.action}
            </Button>
          </Link>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleDismiss}
            data-testid="dismiss-later"
          >
            Plus tard
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

interface UpgradeRecommendationsListProps {
  recommendations: Recommendation[];
  className?: string;
}

export function UpgradeRecommendationsList({ recommendations, className }: UpgradeRecommendationsListProps) {
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  if (!recommendations || recommendations.length === 0) return null;

  const handleDismiss = (index: number) => {
    setDismissedIds(prev => new Set(prev).add(index.toString()));
  };

  const visibleRecommendations = recommendations.filter((_, index) => 
    !dismissedIds.has(index.toString())
  );

  if (visibleRecommendations.length === 0) return null;

  return (
    <div className={`space-y-4 ${className}`}>
      {visibleRecommendations.map((recommendation, index) => (
        <UpgradeRecommendation
          key={`${recommendation.reason}-${index}`}
          recommendation={recommendation}
          onDismiss={() => handleDismiss(index)}
        />
      ))}
    </div>
  );
}