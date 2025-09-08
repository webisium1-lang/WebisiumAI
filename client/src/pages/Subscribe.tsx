import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'wouter';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, CheckCircle, Loader } from "lucide-react";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const PLANS = {
  classic: { name: "Classic", price: "€12", features: ["Site vitrine (3 pages)", "IA basique : titres & slogans", "Upload logo + choix de thème", "Export HTML + hébergement", "Support email (48h)"] },
  medium: { name: "Medium", price: "€29", features: ["Tout Classic, plus :", "Pages illimitées", "IA avancée : textes longs + SEO", "Formulaire de contact & galerie", "Blog simple", "Hébergement + domaine personnalisé", "Support prioritaire (<24h)"] },
  big: { name: "Big", price: "€69", features: ["Tout Medium, plus :", "IA PRO : génération complète", "Éditeur visual drag & drop", "E-commerce complet", "Blog avancé avec IA", "Facturation automatique", "Support chat en direct"] }
};

const SubscribeForm = ({ planId }: { planId: string }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + '/dashboard?success=true',
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Payment Successful",
        description: "You are now subscribed!",
      });
    }

    setIsLoading(false);
  };

  const plan = PLANS[planId as keyof typeof PLANS];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6">
        <Button
          variant="ghost"
          onClick={() => setLocation('/dashboard')}
          className="mb-4"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour au tableau de bord
        </Button>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Plan Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Plan {plan.name}
                <span className="text-2xl font-bold text-primary">{plan.price}/mois</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center space-x-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span className={index === 0 && feature.includes("Tout") ? "font-medium" : ""}>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Payment Form */}
          <Card>
            <CardHeader>
              <CardTitle>Informations de paiement</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <PaymentElement />
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={!stripe || !elements || isLoading}
                  data-testid="submit-payment-button"
                >
                  {isLoading ? (
                    <>
                      <Loader className="w-4 h-4 mr-2 animate-spin" />
                      Traitement...
                    </>
                  ) : (
                    `S'abonner à ${plan.name} - ${plan.price}/mois`
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default function Subscribe() {
  const { planId } = useParams();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [clientSecret, setClientSecret] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Connexion requise",
        description: "Veuillez vous connecter pour vous abonner.",
        variant: "destructive",
      });
      setLocation('/');
      return;
    }

    if (!planId || !PLANS[planId as keyof typeof PLANS]) {
      setError("Plan invalide");
      return;
    }

    if (isAuthenticated && planId) {
      // Create subscription as soon as the page loads
      apiRequest("POST", "/api/create-subscription", { planId })
        .then((res) => res.json())
        .then((data) => {
          if (data.clientSecret) {
            setClientSecret(data.clientSecret);
          } else {
            setError(data.message || "Erreur lors de la création de l'abonnement");
          }
        })
        .catch((error) => {
          console.error("Subscription creation error:", error);
          setError("Erreur lors de la création de l'abonnement");
          toast({
            title: "Erreur",
            description: "Impossible de créer l'abonnement. Veuillez réessayer.",
            variant: "destructive",
          });
        });
    }
  }, [isAuthenticated, authLoading, planId, toast, setLocation]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-destructive">Erreur</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="mb-4">{error}</p>
            <Button onClick={() => setLocation('/dashboard')} data-testid="back-to-dashboard-button">
              Retour au tableau de bord
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" aria-label="Loading"/>
          <p>Préparation du paiement...</p>
        </div>
      </div>
    );
  }

  // Make SURE to wrap the form in <Elements> which provides the stripe context.
  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <SubscribeForm planId={planId!} />
    </Elements>
  );
}