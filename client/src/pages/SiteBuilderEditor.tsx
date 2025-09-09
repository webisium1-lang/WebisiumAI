import { useState, useEffect, useRef } from 'react';
import { useParams } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Save, 
  Eye, 
  Palette, 
  Type, 
  Image, 
  Layout,
  Plus,
  MessageCircle,
  Brain,
  Undo,
  Redo,
  Settings,
  Globe,
  Smartphone,
  Monitor,
  Loader2,
  Sparkles,
  Zap,
  ShoppingCart,
  Calendar,
  Mail,
  Camera,
  Users,
  Star
} from 'lucide-react';

interface SiteBuilderEditorProps {
  siteId: string;
}

const EXTENSION_TEMPLATES = [
  { id: 'contact', name: 'Formulaire Contact', icon: <Mail className="w-5 h-5" />, description: 'Formulaire de contact avec envoi email' },
  { id: 'gallery', name: 'Galerie Photos', icon: <Camera className="w-5 h-5" />, description: 'Galerie d\'images responsive' },
  { id: 'testimonials', name: 'Témoignages', icon: <Star className="w-5 h-5" />, description: 'Section témoignages clients' },
  { id: 'team', name: 'Équipe', icon: <Users className="w-5 h-5" />, description: 'Présentation de l\'équipe' },
  { id: 'shop', name: 'Boutique', icon: <ShoppingCart className="w-5 h-5" />, description: 'E-commerce complet' },
  { id: 'booking', name: 'Réservations', icon: <Calendar className="w-5 h-5" />, description: 'Système de réservation' },
];

export default function SiteBuilderEditor({ siteId }: SiteBuilderEditorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  // States
  const [aiMessage, setAiMessage] = useState('');
  const [selectedElement, setSelectedElement] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [editMode, setEditMode] = useState<'visual' | 'code'>('visual');
  const [showExtensions, setShowExtensions] = useState(false);
  
  // Données du site
  const { data: site, isLoading } = useQuery({
    queryKey: ['/api/sites', siteId],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/sites/${siteId}`);
      return response.json();
    },
  });
  
  // Sauvegarder le site
  const saveSiteMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('PUT', `/api/sites/${siteId}`, data);
    },
    onSuccess: () => {
      toast({
        title: "✅ Site sauvegardé !",
        description: "Vos modifications ont été enregistrées",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/sites', siteId] });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder le site",
        variant: "destructive",
      });
    }
  });
  
  // Modification IA
  const aiModificationMutation = useMutation({
    mutationFn: async (prompt: string) => {
      const response = await apiRequest('POST', '/api/ai/modify-site', {
        siteId,
        prompt,
        currentHtml: site?.htmlContent,
        currentCss: site?.cssContent
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "🤖 Modification IA appliquée !",
        description: "L'IA a modifié votre site",
      });
      // Mettre à jour l'iframe
      updateIframe(data.htmlContent, data.cssContent);
      queryClient.invalidateQueries({ queryKey: ['/api/sites', siteId] });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur IA",
        description: error.response?.data?.message || "Impossible de modifier le site",
        variant: "destructive",
      });
    }
  });
  
  // Ajouter extension
  const addExtensionMutation = useMutation({
    mutationFn: async (extensionId: string) => {
      const response = await apiRequest('POST', '/api/ai/add-extension', {
        siteId,
        extensionId,
        currentHtml: site?.htmlContent,
        currentCss: site?.cssContent
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "🎉 Extension ajoutée !",
        description: `L'extension a été intégrée à votre site`,
      });
      updateIframe(data.htmlContent, data.cssContent);
      queryClient.invalidateQueries({ queryKey: ['/api/sites', siteId] });
      setShowExtensions(false);
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter l'extension",
        variant: "destructive",
      });
    }
  });
  
  const updateIframe = (html: string, css: string) => {
    if (iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <style>${css}</style>
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>
            <body>${html}</body>
          </html>
        `);
        doc.close();
      }
    }
  };
  
  const handleAiModification = () => {
    if (!aiMessage.trim()) return;
    aiModificationMutation.mutate(aiMessage);
    setAiMessage('');
  };
  
  const handleSave = () => {
    if (!site) return;
    saveSiteMutation.mutate({
      htmlContent: site.htmlContent,
      cssContent: site.cssContent
    });
  };
  
  const getViewportClass = () => {
    switch (viewMode) {
      case 'mobile': return 'w-80 h-[600px]';
      case 'tablet': return 'w-[768px] h-[600px]';
      default: return 'w-full h-[600px]';
    }
  };
  
  useEffect(() => {
    if (site && iframeRef.current) {
      updateIframe(site.htmlContent || '', site.cssContent || '');
    }
  }, [site]);
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }
  
  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header Toolbar */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-semibold">{site?.title}</h1>
            <Badge variant="outline">En édition</Badge>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Viewport controls */}
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
              <Button
                variant={viewMode === 'desktop' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('desktop')}
              >
                <Monitor className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'tablet' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('tablet')}
              >
                <Smartphone className="w-4 h-4 rotate-90" />
              </Button>
              <Button
                variant={viewMode === 'mobile' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('mobile')}
              >
                <Smartphone className="w-4 h-4" />
              </Button>
            </div>
            
            <Button variant="outline" size="sm">
              <Eye className="w-4 h-4 mr-2" />
              Aperçu
            </Button>
            
            <Button 
              onClick={handleSave}
              disabled={saveSiteMutation.isPending}
              size="sm"
            >
              <Save className="w-4 h-4 mr-2" />
              Sauvegarder
            </Button>
            
            <Button size="sm">
              <Globe className="w-4 h-4 mr-2" />
              Publier
            </Button>
          </div>
        </div>
      </div>
      
      <div className="flex-1 flex">
        {/* Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <Tabs defaultValue="ai" className="flex-1">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="ai">
                <Brain className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="design">
                <Palette className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="content">
                <Type className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="extensions">
                <Plus className="w-4 h-4" />
              </TabsTrigger>
            </TabsList>
            
            {/* Assistant IA */}
            <TabsContent value="ai" className="flex-1 p-4">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <Sparkles className="w-4 h-4" />
                      Assistant IA
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Textarea
                      value={aiMessage}
                      onChange={(e) => setAiMessage(e.target.value)}
                      placeholder="Ex: Change la couleur du header en bleu, ajoute une section témoignages, modifie le texte de la page d'accueil..."
                      rows={4}
                    />
                    <Button 
                      onClick={handleAiModification}
                      disabled={!aiMessage.trim() || aiModificationMutation.isPending}
                      className="w-full"
                    >
                      {aiModificationMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          IA en cours...
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4 mr-2" />
                          Modifier avec l'IA
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Suggestions IA</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {['Change les couleurs en vert', 'Ajoute une galerie photos', 'Modifie le texte d\'accueil'].map((suggestion, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          size="sm"
                          className="w-full text-left justify-start text-xs"
                          onClick={() => setAiMessage(suggestion)}
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            {/* Design */}
            <TabsContent value="design" className="flex-1 p-4">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Couleurs</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-6 gap-2">
                      {['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'].map((color) => (
                        <div
                          key={color}
                          className="w-8 h-8 rounded cursor-pointer border-2 border-gray-200 hover:border-gray-400"
                          style={{ backgroundColor: color }}
                          onClick={() => setAiMessage(`Change la couleur principale en ${color}`)}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Polices</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {['Arial', 'Georgia', 'Times', 'Helvetica'].map((font) => (
                        <Button
                          key={font}
                          variant="outline"
                          size="sm"
                          className="w-full justify-start"
                          style={{ fontFamily: font }}
                          onClick={() => setAiMessage(`Change la police en ${font}`)}
                        >
                          {font}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            {/* Contenu */}
            <TabsContent value="content" className="flex-1 p-4">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Sections</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {['Header', 'Hero', 'Services', 'À propos', 'Contact', 'Footer'].map((section) => (
                      <Button
                        key={section}
                        variant="outline"
                        size="sm"
                        className="w-full justify-start"
                        onClick={() => setAiMessage(`Modifie la section ${section}`)}
                      >
                        <Layout className="w-4 h-4 mr-2" />
                        {section}
                      </Button>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            {/* Extensions */}
            <TabsContent value="extensions" className="flex-1 p-4">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Extensions Disponibles</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {EXTENSION_TEMPLATES.map((extension) => (
                      <Card
                        key={extension.id}
                        className="cursor-pointer hover:bg-gray-50 transition-colors"
                        onClick={() => addExtensionMutation.mutate(extension.id)}
                      >
                        <CardContent className="p-3">
                          <div className="flex items-center gap-3">
                            {extension.icon}
                            <div className="flex-1">
                              <h4 className="font-medium text-sm">{extension.name}</h4>
                              <p className="text-xs text-gray-600">{extension.description}</p>
                            </div>
                            <Plus className="w-4 h-4 text-blue-600" />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        {/* Main Editor */}
        <div className="flex-1 flex flex-col bg-gray-100">
          <div className="flex-1 flex items-center justify-center p-6">
            <div className={`bg-white shadow-lg transition-all duration-300 ${getViewportClass()}`}>
              <iframe
                ref={iframeRef}
                className="w-full h-full border-0 rounded"
                title="Site Preview"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}