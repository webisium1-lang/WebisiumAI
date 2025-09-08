import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { 
  Crown, 
  Shield, 
  CheckCircle, 
  AlertCircle,
  Zap
} from 'lucide-react';

export default function AdminActivation() {
  const { toast } = useToast();
  const [email, setEmail] = useState('webisium1@gmail.com');

  // Mutation pour forcer l'activation admin
  const forceActivateMutation = useMutation({
    mutationFn: async (email: string) => {
      return apiRequest('POST', '/api/admin/force-activate', { email });
    },
    onSuccess: () => {
      toast({
        title: "🔓 Privilèges Activés !",
        description: "Votre compte a maintenant un accès administrateur illimité",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: error.response?.data?.message || "Impossible d'activer les privilèges",
        variant: "destructive",
      });
    }
  });

  const handleForceActivate = () => {
    if (email.trim()) {
      forceActivateMutation.mutate(email.trim());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900 dark:to-orange-900 p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            🚨 Activation Admin d'Urgence
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-4">
            Solution de secours pour débloquer vos privilèges
          </p>
        </div>

        {/* Info importante */}
        <Alert className="border-orange-200 bg-orange-50 dark:bg-orange-900/20">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Problème d'authentification détecté.</strong> Utilisez cette méthode de secours 
            pour forcer l'activation de vos privilèges administrateur.
          </AlertDescription>
        </Alert>

        {/* Formulaire d'activation forcée */}
        <Card className="border-2 border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-300">
              <Shield className="w-6 h-6" />
              Activation Forcée
            </CardTitle>
            <CardDescription className="text-red-600 dark:text-red-400">
              Cette route bypass l'authentification normale
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-email">Email Administrateur</Label>
              <Input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="webisium1@gmail.com"
                className="border-red-200 focus:border-red-400"
              />
            </div>

            <Button 
              onClick={handleForceActivate}
              disabled={forceActivateMutation.isPending || !email.trim()}
              className="w-full bg-red-600 hover:bg-red-700 text-white"
              size="lg"
            >
              {forceActivateMutation.isPending ? (
                "🔄 Activation en cours..."
              ) : (
                "🚨 FORCER L'ACTIVATION ADMIN"
              )}
            </Button>

            {forceActivateMutation.isSuccess && (
              <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20">
                <CheckCircle className="h-4 w-4" />
                <AlertDescription className="text-green-700 dark:text-green-300">
                  ✅ <strong>Privilèges activés avec succès !</strong><br/>
                  Reconnectez-vous pour que les changements prennent effet.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="w-6 h-6" />
              Que faire après activation ?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal list-inside space-y-2">
              <li>✅ <strong>Activation forcée réussie</strong> (si bouton vert ci-dessus)</li>
              <li>🔄 <strong>Reconnectez-vous</strong> à votre compte Replit</li>
              <li>🏠 <strong>Allez au Dashboard</strong> via le menu principal</li>
              <li>👑 <strong>Vérifiez l'Admin Panel</strong> - vous devriez avoir tous les accès</li>
              <li>♾️ <strong>Profitez de l'accès illimité !</strong></li>
            </ol>
          </CardContent>
        </Card>

        {/* Actions rapides */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button 
            onClick={() => window.location.href = '/dashboard'}
            variant="outline"
            className="h-12"
          >
            🏠 Retour Dashboard
          </Button>
          <Button 
            onClick={() => window.location.href = '/admin'}
            variant="outline"
            className="h-12"
          >
            👑 Admin Panel
          </Button>
        </div>
      </div>
    </div>
  );
}