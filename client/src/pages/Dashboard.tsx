import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { useRecommendations } from "@/hooks/useRecommendations";
import { UpgradeRecommendationsList } from "@/components/UpgradeRecommendation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Globe, 
  Users, 
  Euro, 
  Crown, 
  Plus, 
  Edit, 
  Eye, 
  Trash2, 
  Store,
  Home,
  FileText,
  Settings,
  LogOut,
  Croissant,
  MessageSquare,
  Brain,
  Cog,
  Shield
} from "lucide-react";
import type { Site, User } from "@shared/schema";

export default function Dashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { recommendations, hasRecommendations } = useRecommendations();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: sites = [], isLoading: sitesLoading } = useQuery<Site[]>({
    queryKey: ["/api/sites"],
    enabled: isAuthenticated,
    retry: false,
  });

  const deleteSiteMutation = useMutation({
    mutationFn: async (siteId: string) => {
      await apiRequest("DELETE", `/api/sites/${siteId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sites"] });
      toast({
        title: "Site supprimé",
        description: "Le site a été supprimé avec succès.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le site.",
        variant: "destructive",
      });
    },
  });

  const handleDeleteSite = async (siteId: string, siteName: string) => {
    if (confirm(`Êtes-vous sûr de vouloir supprimer le site "${siteName}" ? Cette action est irréversible.`)) {
      deleteSiteMutation.mutate(siteId);
    }
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-64 bg-card border-r border-border flex flex-col">
        <div className="p-6 border-b border-border">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
              W
            </div>
            <span className="text-lg font-bold">WEBISIUM</span>
          </div>
        </div>
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            <li>
              <div className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-primary/10 text-primary">
                <Home className="w-5 h-5" />
                <span>Vue d'ensemble</span>
              </div>
            </li>
            <li>
              <Link
                href="/chat"
                className="flex items-center space-x-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                data-testid="chat-navigation-link"
              >
                <MessageSquare className="w-5 h-5" />
                <span>Assistant IA</span>
              </Link>
            </li>
            <li>
              <Link
                href="/ai-monitoring"
                className="flex items-center space-x-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                data-testid="ai-monitoring-navigation-link"
              >
                <Brain className="w-5 h-5" />
                <span>🤖 Monitoring IA</span>
              </Link>
            </li>
            <li>
              <Link
                href="/app-manager"
                className="flex items-center space-x-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                data-testid="app-manager-navigation-link"
              >
                <Cog className="w-5 h-5" />
                <span>⚙️ App Manager</span>
              </Link>
            </li>
            <li>
              <Link
                href="/admin"
                className="flex items-center space-x-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                data-testid="admin-panel-navigation-link"
              >
                <Shield className="w-5 h-5" />
                <span>👑 Admin Panel</span>
              </Link>
            </li>
            <li>
              <div className="flex items-center space-x-3 px-3 py-2 rounded-lg text-muted-foreground">
                <Globe className="w-5 h-5" />
                <span>Mes sites</span>
              </div>
            </li>
            <li>
              <div className="flex items-center space-x-3 px-3 py-2 rounded-lg text-muted-foreground">
                <FileText className="w-5 h-5" />
                <span>Factures</span>
              </div>
            </li>
            <li>
              <div className="flex items-center space-x-3 px-3 py-2 rounded-lg text-muted-foreground">
                <Settings className="w-5 h-5" />
                <span>Paramètres</span>
              </div>
            </li>
          </ul>
        </nav>
        <div className="p-4 border-t border-border">
          <button
            onClick={() => window.location.href = "/api/logout"}
            className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground w-full"
            data-testid="logout-button"
          >
            <LogOut className="w-5 h-5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="welcome-message">
              Bonjour, {user?.firstName || 'Utilisateur'} !
            </h1>
            <p className="text-muted-foreground">Voici un aperçu de votre activité sur Webisium.</p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm">Sites créés</p>
                    <p className="text-2xl font-bold" data-testid="stats-sites">{sites.length}</p>
                  </div>
                  <Globe className="w-8 h-8 text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm">Visiteurs ce mois</p>
                    <p className="text-2xl font-bold" data-testid="stats-visitors">-</p>
                  </div>
                  <Users className="w-8 h-8 text-chart-2" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm">Chiffre d'affaires</p>
                    <p className="text-2xl font-bold" data-testid="stats-revenue">-</p>
                  </div>
                  <Euro className="w-8 h-8 text-chart-3" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm">Abonnement</p>
                    <p className="text-2xl font-bold text-primary" data-testid="stats-plan">
                      {user?.currentPlan && user.currentPlan !== 'none' ? user.currentPlan : 'Aucun'}
                    </p>
                  </div>
                  <Crown className="w-8 h-8 text-big" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Personalized Recommendations */}
          {hasRecommendations && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Crown className="w-5 h-5 text-primary" />
                Recommandations pour vous
              </h2>
              <UpgradeRecommendationsList recommendations={recommendations} />
            </div>
          )}

          {/* Create New Site CTA */}
          <Card className="bg-gradient-to-r from-primary to-chart-1 text-primary-foreground mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-2">Créer un nouveau site</h2>
              <p className="mb-4 opacity-90">Utilisez l'IA pour générer un site professionnel en quelques minutes.</p>
              <Button
                onClick={() => setLocation("/create/choose-pack")}
                variant="secondary"
                className="bg-primary-foreground text-primary hover:opacity-90"
                data-testid="create-site-button"
              >
                <Plus className="w-4 h-4 mr-2" />
                Commencer maintenant
              </Button>
            </CardContent>
          </Card>

          {/* Recent Sites */}
          <Card>
            <CardHeader>
              <CardTitle>Mes sites récents</CardTitle>
            </CardHeader>
            <CardContent>
              {sitesLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto" />
                </div>
              ) : sites.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Globe className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun site créé pour le moment.</p>
                  <Button
                    onClick={() => setLocation("/create/choose-pack")}
                    variant="outline"
                    className="mt-4"
                    data-testid="create-first-site-button"
                  >
                    Créer votre premier site
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {sites.map((site: Site) => (
                    <div key={site.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                          <Globe className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-semibold" data-testid={`site-name-${site.id}`}>{site.name}</h4>
                          <p className="text-sm text-muted-foreground" data-testid={`site-domain-${site.id}`}>
                            {site.customDomain || site.domain || `${site.name?.toLowerCase().replace(/\s+/g, '-')}.webisium.io`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          onClick={() => setLocation(`/site/${site.id}/edit`)}
                          size="sm"
                          data-testid={`edit-site-${site.id}`}
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Modifier
                        </Button>
                        {site.isPublished && (
                          <Button
                            onClick={() => window.open(`/api/sites/${site.id}/html`, '_blank')}
                            variant="outline"
                            size="sm"
                            data-testid={`view-site-${site.id}`}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            Voir
                          </Button>
                        )}
                        {user?.currentPlan === 'big' && (
                          <Button
                            onClick={() => setLocation(`/site/${site.id}/shop`)}
                            variant="secondary"
                            size="sm"
                            className="bg-big text-white hover:opacity-90"
                            data-testid={`shop-site-${site.id}`}
                          >
                            <Store className="w-4 h-4 mr-1" />
                            E-commerce (PRO)
                          </Button>
                        )}
                        <Button
                          onClick={() => handleDeleteSite(site.id, site.name)}
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground hover:text-destructive"
                          data-testid={`delete-site-${site.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
