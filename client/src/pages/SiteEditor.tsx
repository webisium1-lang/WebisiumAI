import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { useToast } from "@/hooks/use-toast";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ArrowLeft, 
  Type, 
  Image, 
  Square, 
  Grid3X3, 
  FileText, 
  Bot, 
  Save, 
  Eye, 
  X,
  Plus,
  Trash2,
  Move
} from "lucide-react";
import SitePreview from "@/components/SitePreview";
import { SubscriptionGuard } from "@/components/SubscriptionGuard";
import type { Site } from "@shared/schema";

interface ContentBlock {
  id: string;
  type: 'text' | 'image' | 'button' | 'gallery' | 'form';
  content: any;
  styles: any;
}

interface SiteContent {
  title: string;
  tagline: string;
  blocks: ContentBlock[];
  seoTitle: string;
  seoDescription: string;
  styles: {
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
  };
}

export default function SiteEditor() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { 
    canUseBasicAI, 
    canUseAdvancedAI, 
    canUseContactForms, 
    canUseGallery, 
    currentPlan,
    maxPages 
  } = useSubscription();
  const { toast } = useToast();
  const { handleError } = useErrorHandler();
  const queryClient = useQueryClient();

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [showAIHelper, setShowAIHelper] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [previewMode, setPreviewMode] = useState(false);
  const [siteContent, setSiteContent] = useState<SiteContent>({
    title: "",
    tagline: "",
    blocks: [],
    seoTitle: "",
    seoDescription: "",
    styles: {
      primaryColor: "#3b82f6",
      secondaryColor: "#1f2937",
      fontFamily: "Inter"
    }
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      handleError(new Error("Unauthorized"), {
        customMessage: "Vous avez été déconnecté.",
        redirectToLogin: true
      });
    }
  }, [isAuthenticated, authLoading, handleError]);

  const { data: site, isLoading: siteLoading } = useQuery<Site>({
    queryKey: ["/api/sites", id],
    enabled: isAuthenticated && !!id,
    retry: false,
  });

  useEffect(() => {
    if (site?.content) {
      const content = site.content as any;
      // S'assurer que blocks est toujours un tableau pour éviter les erreurs
      setSiteContent({
        title: content.title || site.name || "",
        tagline: content.tagline || site.businessDescription || "",
        blocks: Array.isArray(content.blocks) ? content.blocks : [],
        seoTitle: content.seoTitle || site.seoTitle || site.name || "",
        seoDescription: content.seoDescription || site.seoDescription || site.businessDescription || "",
        styles: content.styles || {
          primaryColor: "#3b82f6",
          secondaryColor: "#1f2937",
          fontFamily: "Inter"
        }
      });
    } else if (site) {
      // Initialize with basic content structure
      setSiteContent({
        title: site.name || "",
        tagline: site.businessDescription || "",
        blocks: [
          {
            id: "header-1",
            type: "text",
            content: { text: site.name || "Mon Site Web", tag: "h1" },
            styles: { fontSize: "2xl", color: "primary", textAlign: "center" }
          },
          {
            id: "hero-1", 
            type: "text",
            content: { text: site.businessDescription || "Bienvenue sur notre site", tag: "p" },
            styles: { fontSize: "lg", color: "muted-foreground", textAlign: "center" }
          }
        ],
        seoTitle: site.seoTitle || site.name || "",
        seoDescription: site.seoDescription || site.businessDescription || "",
        styles: {
          primaryColor: "#3b82f6",
          secondaryColor: "#1f2937", 
          fontFamily: "Inter"
        }
      });
    }
  }, [site]);

  const saveSiteMutation = useMutation({
    mutationFn: async (content: SiteContent) => {
      const htmlContent = generateHTML(content);
      
      await apiRequest("PUT", `/api/sites/${id}`, {
        content,
        seoTitle: content.seoTitle,
        seoDescription: content.seoDescription,
      });

      await apiRequest("POST", `/api/sites/${id}/publish`, { htmlContent });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sites", id] });
      toast({
        title: "Site sauvegardé",
        description: "Vos modifications ont été publiées avec succès.",
      });
    },
    onError: (error) => {
      handleError(error, {
        customMessage: "Impossible de sauvegarder le site."
      });
    },
  });

  const generateContentMutation = useMutation({
    mutationFn: async ({ type, prompt }: { type: string; prompt: string }) => {
      const response = await apiRequest("POST", "/api/ai/generate-content", {
        type,
        prompt,
        options: { length: "medium", tone: "professional" }
      });
      return response.json();
    },
    onSuccess: (data) => {
      const newBlock: ContentBlock = {
        id: `ai-${Date.now()}`,
        type: "text",
        content: { text: data.content, tag: "p" },
        styles: { fontSize: "base", color: "foreground", textAlign: "left" }
      };
      
      setSiteContent(prev => ({
        ...prev,
        blocks: [...prev.blocks, newBlock]
      }));
      
      setShowAIHelper(false);
      setAiPrompt("");
      
      toast({
        title: "Contenu généré",
        description: "Le contenu IA a été ajouté à votre site.",
      });
    },
    onError: (error) => {
      // Check if it's a subscription error
      if (error?.message?.includes('403') || error?.message?.includes('SUBSCRIPTION_REQUIRED')) {
        toast({
          title: "Abonnement requis",
          description: "Vous devez avoir un abonnement actif pour utiliser l'IA.",
          variant: "destructive",
        });
        return;
      }
      handleError(error, {
        customMessage: "La génération de contenu a échoué."
      });
    },
  });

  const addBlock = useCallback((type: ContentBlock['type']) => {
    const newBlock: ContentBlock = {
      id: `block-${Date.now()}`,
      type,
      content: getDefaultContent(type),
      styles: getDefaultStyles(type)
    };

    setSiteContent(prev => ({
      ...prev,
      blocks: [...(prev.blocks || []), newBlock]
    }));
  }, []);

  const getDefaultContent = (type: ContentBlock['type']) => {
    switch (type) {
      case 'text':
        return { text: "Nouveau texte", tag: "p" };
      case 'image':
        return { src: "https://via.placeholder.com/400x200", alt: "Image" };
      case 'button':
        return { text: "Cliquez ici", link: "#" };
      case 'gallery':
        return { images: [] };
      case 'form':
        return { fields: [{ type: "text", label: "Nom", required: true }] };
      default:
        return {};
    }
  };

  const getDefaultStyles = (type: ContentBlock['type']) => {
    switch (type) {
      case 'text':
        return { fontSize: "base", color: "foreground", textAlign: "left" };
      case 'image':
        return { width: "full", height: "auto", objectFit: "cover" };
      case 'button':
        return { bgColor: "primary", textColor: "primary-foreground", padding: "md" };
      default:
        return {};
    }
  };

  const updateBlock = useCallback((blockId: string, updates: Partial<ContentBlock>) => {
    setSiteContent(prev => ({
      ...prev,
      blocks: (prev.blocks || []).map(block =>
        block.id === blockId ? { ...block, ...updates } : block
      )
    }));
  }, []);

  const deleteBlock = useCallback((blockId: string) => {
    setSiteContent(prev => ({
      ...prev,
      blocks: (prev.blocks || []).filter(block => block.id !== blockId)
    }));
    setSelectedBlockId(null);
  }, []);

  const generateHTML = useCallback((content: SiteContent) => {
    const blocksHTML = content.blocks.map(block => {
      switch (block.type) {
        case 'text':
          const Tag = block.content.tag || 'p';
          return `<${Tag} class="text-${block.styles.fontSize} text-${block.styles.color} text-${block.styles.textAlign} mb-4">${block.content.text}</${Tag}>`;
        case 'image':
          return `<img src="${block.content.src}" alt="${block.content.alt}" class="w-${block.styles.width} h-${block.styles.height} object-${block.styles.objectFit} mb-4">`;
        case 'button':
          return `<a href="${block.content.link}" class="inline-block bg-${block.styles.bgColor} text-${block.styles.textColor} px-${block.styles.padding} py-${block.styles.padding} rounded-lg hover:opacity-90 mb-4">${block.content.text}</a>`;
        default:
          return '';
      }
    }).join('\n');

    return `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${content.seoTitle}</title>
    <meta name="description" content="${content.seoDescription}">
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body { font-family: '${content.styles.fontFamily}', sans-serif; }
        :root {
            --primary: ${content.styles.primaryColor};
            --secondary: ${content.styles.secondaryColor};
        }
    </style>
</head>
<body class="bg-white">
    <div class="container mx-auto px-4 py-8">
        ${blocksHTML}
    </div>
</body>
</html>`;
  }, []);

  const selectedBlock = useMemo(() => 
    selectedBlockId ? siteContent.blocks.find(b => b.id === selectedBlockId) : null,
    [selectedBlockId, siteContent.blocks]
  );

  if (authLoading || siteLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!site) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Site non trouvé</h1>
          <Button onClick={() => setLocation("/dashboard")}>Retour au dashboard</Button>
        </div>
      </div>
    );
  }

  if (previewMode) {
    return (
      <div className="h-screen flex flex-col bg-background">
        <div className="h-16 bg-card border-b border-border flex items-center justify-between px-6">
          <h2 className="font-semibold">Aperçu - {site.name}</h2>
          <Button onClick={() => setPreviewMode(false)} data-testid="exit-preview">
            <X className="w-4 h-4 mr-2" />
            Fermer l'aperçu
          </Button>
        </div>
        <div className="flex-1">
          <SitePreview content={siteContent} />
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-background">
      {/* Left Toolbar */}
      <div className="w-64 bg-card border-r border-border flex flex-col">
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Éléments</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/dashboard")}
              data-testid="close-editor"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex-1 p-4 overflow-auto">
          <div className="space-y-4">
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => addBlock('text')}
              data-testid="add-text-block"
            >
              <Type className="w-4 h-4 mr-2" />
              Texte
            </Button>
            
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => addBlock('image')}
              data-testid="add-image-block"
            >
              <Image className="w-4 h-4 mr-2" />
              Image
            </Button>
            
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => addBlock('button')}
              data-testid="add-button-block"
            >
              <Square className="w-4 h-4 mr-2" />
              Bouton
            </Button>
            
            {canUseGallery ? (
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => addBlock('gallery')}
                data-testid="add-gallery-block"
              >
                <Grid3X3 className="w-4 h-4 mr-2" />
                Galerie
              </Button>
            ) : (
              <SubscriptionGuard feature="Galerie photo" showUpgradeCard={false}>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  disabled
                  data-testid="add-gallery-disabled"
                >
                  <Grid3X3 className="w-4 h-4 mr-2" />
                  Galerie (Medium+)
                </Button>
              </SubscriptionGuard>
            )}
            
            {canUseContactForms ? (
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => addBlock('form')}
                data-testid="add-form-block"
              >
                <FileText className="w-4 h-4 mr-2" />
                Formulaire
              </Button>
            ) : (
              <SubscriptionGuard feature="Formulaire de contact" showUpgradeCard={false}>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  disabled
                  data-testid="add-form-disabled"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Formulaire (Medium+)
                </Button>
              </SubscriptionGuard>
            )}
          </div>
          
          <div className="mt-6 pt-6 border-t border-border">
            <h4 className="font-medium mb-3">IA Assistant</h4>
            {canUseBasicAI ? (
              <div className="space-y-2">
                <Button
                  onClick={() => setShowAIHelper(true)}
                  className="w-full bg-primary/10 border border-primary text-primary hover:bg-primary/20"
                  data-testid="ai-helper-button"
                >
                  <Bot className="w-4 h-4 mr-2" />
                  {currentPlan === 'classic' ? 'IA Basique (Titres/Slogans)' : 
                   currentPlan === 'medium' ? 'IA Avancée (Textes/SEO)' : 
                   'IA PRO (Génération complète)'}
                </Button>
                {maxPages > 0 && (siteContent.blocks || []).length >= maxPages && (
                  <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
                    ⚠️ Limite de {maxPages} pages atteinte (Plan {currentPlan})
                  </p>
                )}
              </div>
            ) : (
              <SubscriptionGuard feature="Génération de contenu IA" showUpgradeCard={false}>
                <Button
                  disabled
                  className="w-full"
                  data-testid="ai-helper-disabled"
                >
                  <Bot className="w-4 h-4 mr-2" />
                  Générer du contenu (Premium)
                </Button>
              </SubscriptionGuard>
            )}
          </div>
        </div>
      </div>

      {/* Main Editor Canvas */}
      <div className="flex-1 flex flex-col">
        {/* Editor Header */}
        <div className="h-16 bg-card border-b border-border flex items-center justify-between px-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/dashboard")}
              data-testid="back-to-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
            <h2 className="font-semibold" data-testid="site-name">{site.name}</h2>
            {site.isPublished && (
              <span className="text-xs bg-chart-2 text-white px-2 py-1 rounded">En ligne</span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              onClick={() => setPreviewMode(true)}
              data-testid="preview-button"
            >
              <Eye className="w-4 h-4 mr-2" />
              Aperçu
            </Button>
            <Button
              onClick={() => saveSiteMutation.mutate(siteContent)}
              disabled={saveSiteMutation.isPending}
              data-testid="publish-button"
            >
              {saveSiteMutation.isPending ? (
                <>
                  <div className="w-4 h-4 mr-2 animate-spin border-2 border-white border-t-transparent rounded-full" />
                  Sauvegarde...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Publier
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 p-6 overflow-auto bg-muted/30">
          <div className="max-w-4xl mx-auto bg-card border border-border rounded-lg shadow-lg">
            <div className="p-8">
              {(siteContent.blocks || []).map((block, index) => (
                <div
                  key={block.id}
                  className={`group relative mb-4 p-4 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                    selectedBlockId === block.id 
                      ? 'border-primary bg-primary/5' 
                      : 'border-transparent hover:border-primary/30'
                  }`}
                  onClick={() => setSelectedBlockId(block.id)}
                  data-testid={`block-${block.id}`}
                >
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0"
                      data-testid={`move-block-${block.id}`}
                    >
                      <Move className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0 text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteBlock(block.id);
                      }}
                      data-testid={`delete-block-${block.id}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                  
                  {block.type === 'text' && (
                    <div
                      className={`text-${block.styles.fontSize} text-${block.styles.color} text-${block.styles.textAlign}`}
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => updateBlock(block.id, {
                        content: { ...block.content, text: e.currentTarget.textContent }
                      })}
                      data-testid={`text-content-${block.id}`}
                    >
                      {block.content.text}
                    </div>
                  )}
                  
                  {block.type === 'image' && (
                    <img
                      src={block.content.src}
                      alt={block.content.alt}
                      className={`w-${block.styles.width} h-${block.styles.height} object-${block.styles.objectFit}`}
                      data-testid={`image-content-${block.id}`}
                    />
                  )}
                  
                  {block.type === 'button' && (
                    <button
                      className={`bg-${block.styles.bgColor} text-${block.styles.textColor} px-${block.styles.padding} py-${block.styles.padding} rounded-lg`}
                      data-testid={`button-content-${block.id}`}
                    >
                      {block.content.text}
                    </button>
                  )}
                </div>
              ))}
              
              {(siteContent.blocks || []).length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Type className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Votre toile est vide. Ajoutez des éléments depuis la barre latérale.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Properties Panel */}
      <div className="w-80 bg-card border-l border-border p-4">
        <div className="space-y-6">
          {selectedBlock ? (
            <>
              <div>
                <h4 className="font-medium mb-3">Propriétés</h4>
                {selectedBlock.type === 'text' && (
                  <div className="space-y-3">
                    <div>
                      <Label>Taille de police</Label>
                      <Select 
                        value={selectedBlock.styles.fontSize} 
                        onValueChange={(value) => updateBlock(selectedBlock.id, {
                          styles: { ...selectedBlock.styles, fontSize: value }
                        })}
                      >
                        <SelectTrigger data-testid="font-size-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sm">Petit</SelectItem>
                          <SelectItem value="base">Normal</SelectItem>
                          <SelectItem value="lg">Grand</SelectItem>
                          <SelectItem value="xl">Très grand</SelectItem>
                          <SelectItem value="2xl">Extra grand</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label>Alignement</Label>
                      <Select 
                        value={selectedBlock.styles.textAlign} 
                        onValueChange={(value) => updateBlock(selectedBlock.id, {
                          styles: { ...selectedBlock.styles, textAlign: value }
                        })}
                      >
                        <SelectTrigger data-testid="text-align-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="left">Gauche</SelectItem>
                          <SelectItem value="center">Centre</SelectItem>
                          <SelectItem value="right">Droite</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
                
                {selectedBlock.type === 'image' && (
                  <div className="space-y-3">
                    <div>
                      <Label>URL de l'image</Label>
                      <Input
                        value={selectedBlock.content.src}
                        onChange={(e) => updateBlock(selectedBlock.id, {
                          content: { ...selectedBlock.content, src: e.target.value }
                        })}
                        data-testid="image-url-input"
                      />
                    </div>
                    <div>
                      <Label>Texte alternatif</Label>
                      <Input
                        value={selectedBlock.content.alt}
                        onChange={(e) => updateBlock(selectedBlock.id, {
                          content: { ...selectedBlock.content, alt: e.target.value }
                        })}
                        data-testid="image-alt-input"
                      />
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div>
              <h4 className="font-medium mb-3">Paramètres du site</h4>
              <div className="space-y-3">
                <div>
                  <Label>Titre du site</Label>
                  <Input
                    value={siteContent.title}
                    onChange={(e) => setSiteContent(prev => ({ ...prev, title: e.target.value }))}
                    data-testid="site-title-input"
                  />
                </div>
                <div>
                  <Label>Slogan</Label>
                  <Input
                    value={siteContent.tagline}
                    onChange={(e) => setSiteContent(prev => ({ ...prev, tagline: e.target.value }))}
                    data-testid="site-tagline-input"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <h4 className="font-medium mb-3">SEO</h4>
            <div className="space-y-3">
              <div>
                <Label>Titre de la page</Label>
                <Input
                  value={siteContent.seoTitle}
                  onChange={(e) => setSiteContent(prev => ({ ...prev, seoTitle: e.target.value }))}
                  data-testid="seo-title-input"
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  value={siteContent.seoDescription}
                  onChange={(e) => setSiteContent(prev => ({ ...prev, seoDescription: e.target.value }))}
                  rows={3}
                  data-testid="seo-description-input"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Helper Modal */}
      {showAIHelper && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <Card className="w-full max-w-md mx-4">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Assistant IA</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAIHelper(false)}
                  data-testid="close-ai-helper"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label>Que voulez-vous générer ?</Label>
                  <Textarea
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Ex: Un paragraphe sur nos services de qualité"
                    rows={3}
                    data-testid="ai-prompt-input"
                  />
                </div>
                
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowAIHelper(false)}
                    className="flex-1"
                    data-testid="cancel-ai-generation"
                  >
                    Annuler
                  </Button>
                  <Button
                    onClick={() => generateContentMutation.mutate({ type: "text", prompt: aiPrompt })}
                    disabled={!aiPrompt.trim() || generateContentMutation.isPending}
                    className="flex-1"
                    data-testid="generate-ai-content"
                  >
                    {generateContentMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 mr-2 animate-spin border-2 border-white border-t-transparent rounded-full" />
                        Génération...
                      </>
                    ) : (
                      <>
                        <Bot className="w-4 h-4 mr-2" />
                        Générer
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
