import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { 
  Crown, 
  Shield, 
  Infinity, 
  Zap, 
  CheckCircle, 
  AlertCircle,
  Users,
  Settings
} from 'lucide-react';

export default function AdminPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Récupération du statut admin
  const { data: adminStatus, isLoading } = useQuery({
    queryKey: ['/api/admin/status'],
    retry: false
  });

  // Récupération des limites utilisateur
  const { data: userLimits } = useQuery({
    queryKey: ['/api/user/limits']
  });

  // Mutation pour activer les privilèges admin
  const activateAdminMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', '/api/admin/activate');
    },
    onSuccess: (data) => {
      toast({
        title: "🔓 Privilèges Activés !",
        description: "Votre compte a maintenant un accès illimité",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/limits'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: error.response?.data?.message || "Impossible d'activer les privilèges",
        variant: "destructive",
      });
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900 dark:to-blue-900 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Crown className="w-16 h-16 mx-auto mb-4 animate-pulse text-purple-500" />
              <p className="text-xl text-gray-600 dark:text-gray-300">
                🔍 Vérification des privilèges...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isAdmin = (adminStatus as any)?.isAdmin;
  const isUnlimited = (adminStatus as any)?.isUnlimited;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900 dark:to-blue-900 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            👑 Panneau d'Administration
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-4">
            Gestion des privilèges et accès illimité
          </p>
        </div>

        {/* Statut Actuel */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-6 h-6" />
              Statut de votre Compte
            </CardTitle>
            <CardDescription>
              Informations sur vos privilèges actuels
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <Crown className="w-5 h-5" />
                  <span>Statut Admin:</span>
                </div>
                <Badge variant={isAdmin ? "default" : "secondary"}>
                  {isAdmin ? "Administrateur" : "Utilisateur"}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <Infinity className="w-5 h-5" />
                  <span>Accès Illimité:</span>
                </div>
                <Badge variant={isUnlimited ? "default" : "outline"}>
                  {isUnlimited ? "Activé" : "Désactivé"}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  <span>Plan:</span>
                </div>
                <Badge variant="outline">
                  {(adminStatus as any)?.currentPlan?.toUpperCase() || "NONE"}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  <span>Rôle:</span>
                </div>
                <Badge variant="outline">
                  {(adminStatus as any)?.role?.toUpperCase() || "USER"}
                </Badge>
              </div>
            </div>

            {(adminStatus as any)?.email && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Compte connecté: <strong>{(adminStatus as any).email}</strong>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Activation des Privilèges */}
        {!isAdmin && (
          <Card className="border-orange-200 bg-orange-50 dark:bg-orange-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
                <Crown className="w-6 h-6" />
                Activer les Privilèges Administrateur
              </CardTitle>
              <CardDescription className="text-orange-600 dark:text-orange-400">
                Obtenez un accès illimité à toutes les fonctionnalités
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Alert>
                  <Zap className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Privilèges incluant :</strong>
                    <ul className="mt-2 list-disc list-inside space-y-1">
                      <li>Sites illimités</li>
                      <li>Générations IA illimitées</li>
                      <li>Accès aux fonctionnalités premium</li>
                      <li>Contrôle total du système</li>
                      <li>Gestion des autres utilisateurs</li>
                    </ul>
                  </AlertDescription>
                </Alert>

                <Button 
                  onClick={() => activateAdminMutation.mutate()}
                  disabled={activateAdminMutation.isPending}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                  size="lg"
                >
                  {activateAdminMutation.isPending ? (
                    "🔄 Activation en cours..."
                  ) : (
                    "🔓 Activer mes Privilèges Administrateur"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Privilèges Activés */}
        {isAdmin && (
          <Card className="border-green-200 bg-green-50 dark:bg-green-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
                <CheckCircle className="w-6 h-6" />
                Privilèges Administrateur Activés
              </CardTitle>
              <CardDescription className="text-green-600 dark:text-green-400">
                Votre compte a un accès illimité
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold text-green-700 dark:text-green-300">
                    ✅ Accès Illimité Activé
                  </h4>
                  <ul className="text-sm space-y-1 text-green-600 dark:text-green-400">
                    <li>• Sites illimités</li>
                    <li>• Pages illimitées</li>
                    <li>• Produits illimités</li>
                    <li>• Générations IA illimitées</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-green-700 dark:text-green-300">
                    🛠️ Fonctionnalités Admin
                  </h4>
                  <ul className="text-sm space-y-1 text-green-600 dark:text-green-400">
                    <li>• Gestion système complète</li>
                    <li>• Monitoring avancé</li>
                    <li>• Configuration IA</li>
                    <li>• Contrôle utilisateurs</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Limites Actuelles */}
        {userLimits && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-6 h-6" />
                Vos Limites Actuelles
              </CardTitle>
              <CardDescription>
                Aperçu de vos quotas et restrictions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {(userLimits as any)?.limits?.maxSites === Infinity ? "∞" : (userLimits as any)?.limits?.maxSites || 0}
                  </div>
                  <div className="text-sm text-gray-500">Sites Max</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {(userLimits as any)?.limits?.maxPages === Infinity ? "∞" : (userLimits as any)?.limits?.maxPages || 0}
                  </div>
                  <div className="text-sm text-gray-500">Pages Max</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {(userLimits as any)?.limits?.maxProducts === Infinity ? "∞" : (userLimits as any)?.limits?.maxProducts || 0}
                  </div>
                  <div className="text-sm text-gray-500">Produits Max</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {(userLimits as any)?.limits?.aiGenerations === Infinity ? "∞" : (userLimits as any)?.limits?.aiGenerations || 0}
                  </div>
                  <div className="text-sm text-gray-500">IA Générations</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Actions Rapides */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button 
            onClick={() => window.location.href = '/app-manager'}
            variant="outline"
            className="h-12"
          >
            ⚙️ App Manager
          </Button>
          <Button 
            onClick={() => window.location.href = '/ai-monitoring'}
            variant="outline"
            className="h-12"
          >
            🤖 Monitoring IA
          </Button>
          <Button 
            onClick={() => window.location.href = '/dashboard'}
            variant="outline"
            className="h-12"
          >
            🏠 Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}