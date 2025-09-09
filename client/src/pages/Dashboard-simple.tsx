import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Globe, Edit, Trash2, ExternalLink } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { Site } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newSite, setNewSite] = useState({
    name: "",
    businessDescription: "",
    sectorType: ""
  });

  // Fetch user sites
  const { data: sites = [], isLoading } = useQuery<Site[]>({
    queryKey: ['/api/sites'],
    enabled: !!user
  });

  // Create site mutation
  const createSiteMutation = useMutation({
    mutationFn: async (siteData: any) => {
      const response = await fetch('/api/ai/generate-site', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(siteData)
      });
      if (!response.ok) throw new Error('Failed to create site');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sites'] });
      setIsCreateOpen(false);
      setNewSite({ name: "", businessDescription: "", sectorType: "" });
      toast({
        title: "Site créé avec succès !",
        description: "Votre nouveau site a été généré par l'IA."
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de créer le site.",
        variant: "destructive"
      });
    }
  });

  // Delete site mutation
  const deleteSiteMutation = useMutation({
    mutationFn: async (siteId: string) => {
      const response = await fetch(`/api/sites/${siteId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete site');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sites'] });
      toast({
        title: "Site supprimé",
        description: "Le site a été supprimé avec succès."
      });
    }
  });

  const handleCreateSite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSite.name || !newSite.businessDescription || !newSite.sectorType) return;
    createSiteMutation.mutate(newSite);
  };

  const handleLogout = () => {
    window.location.href = "/auth/logout";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Globe className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-primary">Webisium</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-muted-foreground">
              Bonjour, {user?.firstName || user?.email}
            </span>
            <Button onClick={handleLogout} variant="outline" size="sm">
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Mes Sites Web</h1>
            <p className="text-muted-foreground">
              Gérez vos sites web créés avec l'IA
            </p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Créer un site
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Créer un nouveau site</DialogTitle>
                <DialogDescription>
                  Décrivez votre projet et notre IA créera votre site web.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateSite} className="space-y-4">
                <div>
                  <Label htmlFor="name">Nom du site</Label>
                  <Input
                    id="name"
                    value={newSite.name}
                    onChange={(e) => setNewSite({ ...newSite, name: e.target.value })}
                    placeholder="Mon entreprise"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="sectorType">Secteur d'activité</Label>
                  <Input
                    id="sectorType"
                    value={newSite.sectorType}
                    onChange={(e) => setNewSite({ ...newSite, sectorType: e.target.value })}
                    placeholder="Restaurant, E-commerce, Services..."
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description de votre activité</Label>
                  <Textarea
                    id="description"
                    value={newSite.businessDescription}
                    onChange={(e) => setNewSite({ ...newSite, businessDescription: e.target.value })}
                    placeholder="Décrivez votre entreprise, vos services, votre vision..."
                    required
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={createSiteMutation.isPending}
                >
                  {createSiteMutation.isPending ? "Création en cours..." : "Créer avec l'IA"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Sites Grid */}
        {sites.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Aucun site créé</h3>
              <p className="text-muted-foreground mb-4">
                Commencez par créer votre premier site web avec l'IA
              </p>
              <Button onClick={() => setIsCreateOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Créer mon premier site
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sites.map((site: Site) => (
              <Card key={site.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{site.name}</CardTitle>
                      <CardDescription>{site.sectorType}</CardDescription>
                    </div>
                    <Badge variant={site.isPublished ? "default" : "secondary"}>
                      {site.isPublished ? "Publié" : "Brouillon"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {site.businessDescription}
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      <Edit className="mr-2 h-4 w-4" />
                      Modifier
                    </Button>
                    {site.isPublished && (
                      <Button size="sm" variant="outline">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => deleteSiteMutation.mutate(site.id)}
                      disabled={deleteSiteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}