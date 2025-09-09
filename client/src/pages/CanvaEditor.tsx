import { useState, useRef, useCallback, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Type, 
  Image, 
  Square, 
  Circle, 
  Triangle,
  MousePointer,
  Move,
  Undo,
  Redo,
  Save,
  Download,
  Upload,
  Palette,
  Settings,
  Layers,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Copy,
  Sparkles,
  Wand2,
  Plus,
  ChevronDown,
  Grid,
  Zap
} from 'lucide-react';

// INTERFACES
interface CanvasElement {
  id: string;
  type: 'text' | 'image' | 'shape' | 'ai-image';
  position: { x: number; y: number };
  size: { width: number; height: number };
  rotation: number;
  zIndex: number;
  visible: boolean;
  locked: boolean;
  properties: any;
}

interface ToolbarTool {
  id: string;
  name: string;
  icon: any;
  category: 'select' | 'text' | 'shapes' | 'images' | 'ai';
  action?: () => void;
}

export default function CanvaEditor({ siteId }: { siteId: string }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // STATES
  const [selectedTool, setSelectedTool] = useState<string>('select');
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [canvasElements, setCanvasElements] = useState<CanvasElement[]>([]);
  const [zoom, setZoom] = useState(100);
  const [showGrid, setShowGrid] = useState(true);
  const [aiImagePrompt, setAiImagePrompt] = useState('');
  const [userTokens, setUserTokens] = useState(0);
  
  // CANVAS REF
  const canvasRef = useRef<HTMLDivElement>(null);

  // BARRE D'OUTILS CANVA STYLE
  const toolbarItems: ToolbarTool[] = [
    { id: 'select', name: 'Sélectionner', icon: MousePointer, category: 'select' },
    { id: 'move', name: 'Déplacer', icon: Move, category: 'select' },
    { id: 'text', name: 'Texte', icon: Type, category: 'text' },
    { id: 'heading', name: 'Titre', icon: Type, category: 'text' },
    { id: 'rectangle', name: 'Rectangle', icon: Square, category: 'shapes' },
    { id: 'circle', name: 'Cercle', icon: Circle, category: 'shapes' },
    { id: 'triangle', name: 'Triangle', icon: Triangle, category: 'shapes' },
    { id: 'image', name: 'Image', icon: Image, category: 'images' },
    { id: 'ai-image', name: 'IA Image', icon: Sparkles, category: 'ai' },
    { id: 'ai-generate', name: 'IA Magic', icon: Wand2, category: 'ai' },
  ];

  // DONNÉES UTILISATEUR
  const { data: userLimits } = useQuery({
    queryKey: ['/api/user/limits'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/user/limits');
      return response.json();
    },
  });

  useEffect(() => {
    if (userLimits) {
      setUserTokens(userLimits.imageTokensLimit - userLimits.imageTokensUsed);
    }
  }, [userLimits]);

  // MUTATIONS
  const generateAiImageMutation = useMutation({
    mutationFn: async (prompt: string) => {
      const response = await apiRequest('POST', '/api/ai/generate-image', { prompt, siteId });
      return response.json();
    },
    onSuccess: (data) => {
      // Ajouter l'image générée au canvas
      const newElement: CanvasElement = {
        id: `ai-image-${Date.now()}`,
        type: 'ai-image',
        position: { x: 50, y: 50 },
        size: { width: 300, height: 300 },
        rotation: 0,
        zIndex: canvasElements.length + 1,
        visible: true,
        locked: false,
        properties: {
          imageUrl: data.imageUrl,
          prompt: prompt,
          alt: `Image IA: ${prompt}`
        }
      };
      setCanvasElements(prev => [...prev, newElement]);
      toast({
        title: "✨ Image IA générée !",
        description: `Tokens restants: ${userTokens - 1}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur génération IA",
        description: error.response?.data?.message || "Impossible de générer l'image",
        variant: "destructive",
      });
    }
  });

  // FONCTIONS D'ÉDITION
  const addElement = useCallback((type: string) => {
    const newElement: CanvasElement = {
      id: `${type}-${Date.now()}`,
      type: type as any,
      position: { x: 100, y: 100 },
      size: type === 'text' ? { width: 200, height: 50 } : { width: 150, height: 150 },
      rotation: 0,
      zIndex: canvasElements.length + 1,
      visible: true,
      locked: false,
      properties: getDefaultProperties(type)
    };
    setCanvasElements(prev => [...prev, newElement]);
    setSelectedElement(newElement.id);
  }, [canvasElements.length]);

  const getDefaultProperties = (type: string) => {
    switch (type) {
      case 'text':
        return {
          content: 'Votre texte ici',
          fontSize: 16,
          fontFamily: 'Inter',
          color: '#000000',
          fontWeight: 'normal',
          textAlign: 'left'
        };
      case 'heading':
        return {
          content: 'Votre titre ici',
          fontSize: 32,
          fontFamily: 'Inter',
          color: '#000000',
          fontWeight: 'bold',
          textAlign: 'center'
        };
      case 'rectangle':
      case 'circle':
      case 'triangle':
        return {
          fill: '#3B82F6',
          stroke: '#1E40AF',
          strokeWidth: 2,
          opacity: 1
        };
      case 'image':
        return {
          src: 'https://via.placeholder.com/300x200',
          alt: 'Image placeholder'
        };
      default:
        return {};
    }
  };

  const generateAiImage = () => {
    if (!aiImagePrompt.trim()) {
      toast({
        title: "Prompt requis",
        description: "Décrivez l'image que vous voulez générer",
        variant: "destructive",
      });
      return;
    }
    
    if (userTokens <= 0) {
      toast({
        title: "Tokens épuisés",
        description: "Passez à un plan supérieur pour plus de générations IA",
        variant: "destructive",
      });
      return;
    }

    generateAiImageMutation.mutate(aiImagePrompt);
  };

  return (
    <div className="h-screen flex bg-gray-50 dark:bg-gray-900 overflow-hidden">
      {/* BARRE D'OUTILS CANVA - GAUCHE */}
      <div className="w-20 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        {/* Header Toolbar */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Outils</h3>
        </div>
        
        {/* Outils par catégorie */}
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {toolbarItems.map((tool) => (
              <Button
                key={tool.id}
                variant={selectedTool === tool.id ? "default" : "ghost"}
                size="sm"
                className="w-full h-12 flex flex-col gap-1 p-2 text-xs"
                onClick={() => {
                  setSelectedTool(tool.id);
                  if (tool.category !== 'select' && tool.category !== 'ai') {
                    addElement(tool.id);
                  }
                }}
                data-testid={`toolbar-${tool.id}`}
              >
                <tool.icon className="w-4 h-4" />
                <span className="text-[10px] leading-none">{tool.name}</span>
              </Button>
            ))}
          </div>
        </ScrollArea>

        {/* Actions rapides */}
        <div className="p-2 border-t border-gray-200 dark:border-gray-700 space-y-1">
          <Button variant="ghost" size="sm" className="w-full h-10">
            <Undo className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="w-full h-10">
            <Redo className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="w-full h-10">
            <Save className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* ZONE DE TRAVAIL PRINCIPALE */}
      <div className="flex-1 flex flex-col">
        {/* Barre de contrôle supérieure */}
        <div className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold">🎨 Éditeur Canva</h1>
            <Badge variant="outline">
              ⚡ Tokens IA: {userTokens}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowGrid(!showGrid)}
            >
              <Grid className="w-4 h-4 mr-2" />
              Grille
            </Button>
            
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setZoom(Math.max(25, zoom - 25))}>-</Button>
              <span className="text-sm min-w-[60px] text-center">{zoom}%</span>
              <Button variant="ghost" size="sm" onClick={() => setZoom(Math.min(200, zoom + 25))}>+</Button>
            </div>
            
            <Button variant="default">
              <Download className="w-4 h-4 mr-2" />
              Publier
            </Button>
          </div>
        </div>

        {/* Canvas principal */}
        <div className="flex-1 overflow-auto p-8 bg-gray-100 dark:bg-gray-850">
          <div 
            ref={canvasRef}
            className="mx-auto bg-white dark:bg-gray-900 shadow-lg relative"
            style={{
              width: '800px',
              height: '600px',
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'top center'
            }}
          >
            {/* Grille de fond */}
            {showGrid && (
              <div 
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage: `
                    linear-gradient(to right, #e5e7eb 1px, transparent 1px),
                    linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)
                  `,
                  backgroundSize: '20px 20px'
                }}
              />
            )}
            
            {/* Éléments du canvas */}
            {canvasElements
              .sort((a, b) => a.zIndex - b.zIndex)
              .map((element) => (
                <CanvasElementComponent
                  key={element.id}
                  element={element}
                  isSelected={selectedElement === element.id}
                  onSelect={setSelectedElement}
                  onUpdate={(updatedElement) => {
                    setCanvasElements(prev => 
                      prev.map(el => el.id === updatedElement.id ? updatedElement : el)
                    );
                  }}
                />
              ))}
          </div>
        </div>
      </div>

      {/* PANNEAU PROPRIÉTÉS - DROITE */}
      <div className="w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col">
        <Tabs defaultValue="properties" className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-3 m-4">
            <TabsTrigger value="properties">Propriétés</TabsTrigger>
            <TabsTrigger value="layers">Calques</TabsTrigger>
            <TabsTrigger value="ai">IA Magic</TabsTrigger>
          </TabsList>
          
          {/* Propriétés de l'élément sélectionné */}
          <TabsContent value="properties" className="flex-1 p-4 space-y-4">
            {selectedElement ? (
              <ElementPropertiesPanel 
                element={canvasElements.find(el => el.id === selectedElement)!}
                onUpdate={(updatedElement) => {
                  setCanvasElements(prev => 
                    prev.map(el => el.id === updatedElement.id ? updatedElement : el)
                  );
                }}
              />
            ) : (
              <div className="text-center text-gray-500 mt-8">
                <Settings className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Sélectionnez un élément pour voir ses propriétés</p>
              </div>
            )}
          </TabsContent>
          
          {/* Gestionnaire de calques */}
          <TabsContent value="layers" className="flex-1 p-4">
            <LayersPanel 
              elements={canvasElements}
              selectedElement={selectedElement}
              onSelectElement={setSelectedElement}
              onUpdateElements={setCanvasElements}
            />
          </TabsContent>
          
          {/* Panneau IA */}
          <TabsContent value="ai" className="flex-1 p-4 space-y-4">
            <div>
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Génération IA
              </h3>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="ai-prompt">Décrivez votre image</Label>
                  <Textarea
                    id="ai-prompt"
                    value={aiImagePrompt}
                    onChange={(e) => setAiImagePrompt(e.target.value)}
                    placeholder="Ex: Un logo moderne pour une startup tech, style minimaliste, couleurs bleu et blanc"
                    className="mt-2"
                    rows={4}
                  />
                </div>
                
                <Button 
                  onClick={generateAiImage}
                  disabled={generateAiImageMutation.isPending || userTokens <= 0}
                  className="w-full"
                >
                  {generateAiImageMutation.isPending ? (
                    "Génération..."
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Générer ({userTokens} tokens)
                    </>
                  )}
                </Button>
                
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  <p>Tokens disponibles: <strong>{userTokens}</strong></p>
                  <p className="text-xs mt-1">
                    {userLimits?.currentPlan === 'big' ? 
                      '🚀 Génération illimitée!' : 
                      'Passez au plan Big pour un accès illimité'
                    }
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// COMPOSANT ÉLÉMENT CANVAS
function CanvasElementComponent({ 
  element, 
  isSelected, 
  onSelect, 
  onUpdate 
}: {
  element: CanvasElement;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onUpdate: (element: CanvasElement) => void;
}) {
  return (
    <div
      className={`absolute cursor-move select-none ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
      style={{
        left: element.position.x,
        top: element.position.y,
        width: element.size.width,
        height: element.size.height,
        transform: `rotate(${element.rotation}deg)`,
        zIndex: element.zIndex,
        opacity: element.locked ? 0.7 : 1
      }}
      onClick={() => onSelect(element.id)}
      data-testid={`canvas-element-${element.id}`}
    >
      <div className="w-full h-full bg-blue-100 border border-blue-300 flex items-center justify-center text-sm">
        {element.type}
      </div>
    </div>
  );
}

// PANNEAU PROPRIÉTÉS
function ElementPropertiesPanel({ 
  element, 
  onUpdate 
}: {
  element: CanvasElement;
  onUpdate: (element: CanvasElement) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <Label>Type d'élément</Label>
        <p className="text-sm text-gray-600 mt-1">{element.type}</p>
      </div>
      <div>
        <Label>Position X</Label>
        <Input
          type="number"
          value={element.position.x}
          onChange={(e) => onUpdate({
            ...element,
            position: { ...element.position, x: parseInt(e.target.value) || 0 }
          })}
          className="mt-2"
        />
      </div>
      <div>
        <Label>Position Y</Label>
        <Input
          type="number"
          value={element.position.y}
          onChange={(e) => onUpdate({
            ...element,
            position: { ...element.position, y: parseInt(e.target.value) || 0 }
          })}
          className="mt-2"
        />
      </div>
    </div>
  );
}

// PANNEAU CALQUES
function LayersPanel({ 
  elements, 
  selectedElement, 
  onSelectElement,
  onUpdateElements
}: {
  elements: CanvasElement[];
  selectedElement: string | null;
  onSelectElement: (id: string) => void;
  onUpdateElements: (elements: CanvasElement[]) => void;
}) {
  return (
    <div className="space-y-2">
      <h3 className="font-semibold mb-4 flex items-center gap-2">
        <Layers className="w-5 h-5" />
        Calques
      </h3>
      
      {elements.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          <Layers className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Aucun élément sur le canvas</p>
        </div>
      ) : (
        <div className="space-y-1">
          {elements.map((element) => (
            <div
              key={element.id}
              className={`p-3 rounded-lg border cursor-pointer ${
                selectedElement === element.id
                  ? 'bg-blue-50 border-blue-200'
                  : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
              }`}
              onClick={() => onSelectElement(element.id)}
            >
              <span className="text-sm font-medium">{element.type}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}