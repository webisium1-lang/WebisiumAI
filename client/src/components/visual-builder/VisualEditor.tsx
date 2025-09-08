import React, { useState, useEffect } from 'react';
import { DndContext, DragEndEvent, DragOverlay, closestCorners } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  Plus, 
  Type, 
  Image, 
  Layout, 
  Square,
  MousePointer,
  Eye,
  Save,
  Smartphone,
  Monitor,
  Tablet,
  Palette,
  Settings,
  ShoppingCart,
  Mail,
  FileText,
  Grid3X3,
  Star,
  Play,
  Calendar
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';

interface ElementType {
  id: string;
  type: 'text' | 'image' | 'button' | 'section' | 'header' | 'footer' | 'product' | 'contact-form' | 'gallery' | 'testimonial' | 'video' | 'calendar';
  content: any;
  style: {
    backgroundColor?: string;
    textColor?: string;
    fontSize?: number;
    padding?: number;
    margin?: number;
    borderRadius?: number;
    textAlign?: 'left' | 'center' | 'right';
  };
  position: { x: number; y: number };
  size: { width: number; height: number };
}

interface VisualEditorProps {
  siteId: string;
  userPlan: 'classic' | 'medium' | 'big';
  onSave: (elements: ElementType[]) => Promise<void>;
}

const ELEMENT_TYPES = [
  { type: 'text', icon: Type, label: 'Texte', plans: ['classic', 'medium', 'big'] },
  { type: 'image', icon: Image, label: 'Image', plans: ['classic', 'medium', 'big'] },
  { type: 'button', icon: MousePointer, label: 'Bouton', plans: ['classic', 'medium', 'big'] },
  { type: 'section', icon: Layout, label: 'Section', plans: ['medium', 'big'] },
  { type: 'product', icon: ShoppingCart, label: 'Produit', plans: ['big'] },
  { type: 'contact-form', icon: Mail, label: 'Formulaire', plans: ['medium', 'big'] },
  { type: 'gallery', icon: Grid3X3, label: 'Galerie', plans: ['medium', 'big'] },
  { type: 'testimonial', icon: Star, label: 'Témoignage', plans: ['medium', 'big'] },
  { type: 'video', icon: Play, label: 'Vidéo', plans: ['big'] },
  { type: 'calendar', icon: Calendar, label: 'Calendrier', plans: ['big'] },
];

export default function VisualEditor({ siteId, userPlan, onSave }: VisualEditorProps) {
  const [elements, setElements] = useState<ElementType[]>([]);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isPreview, setIsPreview] = useState(false);
  const [draggedElement, setDraggedElement] = useState<ElementType | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);

  const generateAiSuggestion = async (elementType: string) => {
    try {
      const response = await fetch('/api/ai/design-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          elementType, 
          siteId,
          existingElements: elements.length 
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        setAiSuggestions(data.suggestions || []);
      }
    } catch (error) {
      console.error('Error getting AI suggestions:', error);
    }
  };

  const addElement = (type: ElementType['type']) => {
    if (!ELEMENT_TYPES.find(et => et.type === type)?.plans.includes(userPlan)) {
      alert(`Cette fonctionnalité nécessite un abonnement supérieur.`);
      return;
    }

    const newElement: ElementType = {
      id: `element-${Date.now()}`,
      type,
      content: getDefaultContent(type),
      style: getDefaultStyle(type),
      position: { x: 50, y: 50 + elements.length * 60 },
      size: { width: 300, height: 100 }
    };

    setElements([...elements, newElement]);
    setSelectedElement(newElement.id);
    generateAiSuggestion(type);
  };

  const getDefaultContent = (type: ElementType['type']) => {
    switch (type) {
      case 'text':
        return { text: 'Cliquez pour modifier ce texte', tag: 'p' };
      case 'image':
        return { src: '', alt: 'Image', caption: '' };
      case 'button':
        return { text: 'Bouton', link: '#', style: 'primary' };
      case 'section':
        return { title: 'Nouvelle Section', children: [] };
      case 'product':
        return { 
          name: 'Produit',
          price: '29.99',
          description: 'Description du produit',
          image: '',
          category: 'general'
        };
      case 'contact-form':
        return { 
          title: 'Nous contacter',
          fields: ['name', 'email', 'message'],
          submitText: 'Envoyer'
        };
      case 'gallery':
        return { images: [], columns: 3, spacing: 'normal' };
      case 'testimonial':
        return {
          quote: 'Témoignage client',
          author: 'Nom du client',
          role: 'Titre/Entreprise',
          rating: 5
        };
      case 'video':
        return { url: '', autoplay: false, controls: true };
      case 'calendar':
        return { type: 'booking', availableSlots: [] };
      default:
        return {};
    }
  };

  const getDefaultStyle = (type: ElementType['type']) => {
    return {
      backgroundColor: type === 'section' ? '#f8f9fa' : 'transparent',
      textColor: '#333333',
      fontSize: 16,
      padding: 20,
      margin: 10,
      borderRadius: type === 'button' ? 8 : 0,
      textAlign: 'left' as const
    };
  };

  const updateElement = (id: string, updates: Partial<ElementType>) => {
    setElements(elements.map(el => 
      el.id === id ? { ...el, ...updates } : el
    ));
  };

  const deleteElement = (id: string) => {
    setElements(elements.filter(el => el.id !== id));
    if (selectedElement === id) {
      setSelectedElement(null);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      setElements((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over.id);
        
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const selectedEl = selectedElement ? elements.find(el => el.id === selectedElement) : null;

  const renderElementPreview = (element: ElementType) => {
    switch (element.type) {
      case 'text':
        return (
          <div style={{
            color: element.style.textColor,
            fontSize: element.style.fontSize,
            textAlign: element.style.textAlign,
            padding: element.style.padding
          }}>
            {element.content.text}
          </div>
        );
      case 'button':
        return (
          <Button 
            style={{
              backgroundColor: element.style.backgroundColor,
              color: element.style.textColor,
              borderRadius: element.style.borderRadius,
              padding: element.style.padding
            }}
          >
            {element.content.text}
          </Button>
        );
      case 'product':
        return (
          <Card className="p-4">
            <div className="aspect-square bg-muted rounded mb-2"></div>
            <h3 className="font-semibold">{element.content.name}</h3>
            <p className="text-lg font-bold text-primary">{element.content.price}€</p>
            <p className="text-sm text-muted-foreground">{element.content.description}</p>
          </Card>
        );
      default:
        return (
          <div className="p-4 border rounded bg-muted">
            {element.type}
          </div>
        );
    }
  };

  const renderElementEditor = (element: ElementType) => {
    return (
      <div className="space-y-4">
        <div>
          <Label>Type</Label>
          <p className="text-sm text-muted-foreground capitalize">{element.type}</p>
        </div>

        {/* Content Editor */}
        {element.type === 'text' && (
          <div className="space-y-2">
            <Label>Contenu</Label>
            <Textarea
              value={element.content.text}
              onChange={(e) => updateElement(element.id, {
                content: { ...element.content, text: e.target.value }
              })}
              placeholder="Votre texte ici..."
            />
            <Select
              value={element.content.tag}
              onValueChange={(value) => updateElement(element.id, {
                content: { ...element.content, tag: value }
              })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Type de texte" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="h1">Titre 1</SelectItem>
                <SelectItem value="h2">Titre 2</SelectItem>
                <SelectItem value="h3">Titre 3</SelectItem>
                <SelectItem value="p">Paragraphe</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {element.type === 'button' && (
          <div className="space-y-2">
            <Label>Texte du bouton</Label>
            <Input
              value={element.content.text}
              onChange={(e) => updateElement(element.id, {
                content: { ...element.content, text: e.target.value }
              })}
            />
            <Label>Lien</Label>
            <Input
              value={element.content.link}
              onChange={(e) => updateElement(element.id, {
                content: { ...element.content, link: e.target.value }
              })}
              placeholder="https://..."
            />
          </div>
        )}

        {element.type === 'product' && (
          <div className="space-y-2">
            <Label>Nom du produit</Label>
            <Input
              value={element.content.name}
              onChange={(e) => updateElement(element.id, {
                content: { ...element.content, name: e.target.value }
              })}
            />
            <Label>Prix (€)</Label>
            <Input
              value={element.content.price}
              onChange={(e) => updateElement(element.id, {
                content: { ...element.content, price: e.target.value }
              })}
            />
            <Label>Description</Label>
            <Textarea
              value={element.content.description}
              onChange={(e) => updateElement(element.id, {
                content: { ...element.content, description: e.target.value }
              })}
            />
          </div>
        )}

        {/* Style Editor */}
        <Separator />
        <div className="space-y-4">
          <h4 className="font-semibold">Style</h4>
          
          <div>
            <Label>Couleur du texte</Label>
            <Input
              type="color"
              value={element.style.textColor}
              onChange={(e) => updateElement(element.id, {
                style: { ...element.style, textColor: e.target.value }
              })}
            />
          </div>

          <div>
            <Label>Couleur d'arrière-plan</Label>
            <Input
              type="color"
              value={element.style.backgroundColor}
              onChange={(e) => updateElement(element.id, {
                style: { ...element.style, backgroundColor: e.target.value }
              })}
            />
          </div>

          <div>
            <Label>Taille de police: {element.style.fontSize}px</Label>
            <Slider
              value={[element.style.fontSize || 16]}
              onValueChange={([value]) => updateElement(element.id, {
                style: { ...element.style, fontSize: value }
              })}
              min={12}
              max={48}
              step={1}
            />
          </div>

          <div>
            <Label>Espacement interne: {element.style.padding}px</Label>
            <Slider
              value={[element.style.padding || 20]}
              onValueChange={([value]) => updateElement(element.id, {
                style: { ...element.style, padding: value }
              })}
              min={0}
              max={60}
              step={4}
            />
          </div>

          <div>
            <Label>Alignement</Label>
            <Select
              value={element.style.textAlign}
              onValueChange={(value: 'left' | 'center' | 'right') => updateElement(element.id, {
                style: { ...element.style, textAlign: value }
              })}
            >
              <SelectTrigger>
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

        <Button
          onClick={() => deleteElement(element.id)}
          variant="destructive"
          size="sm"
        >
          Supprimer
        </Button>
      </div>
    );
  };

  const getViewportClass = () => {
    switch (viewMode) {
      case 'mobile': return 'max-w-sm';
      case 'tablet': return 'max-w-md';
      default: return 'max-w-6xl';
    }
  };

  return (
    <div className="h-screen flex" data-testid="visual-editor">
      {/* Toolbar */}
      <div className="w-80 bg-muted border-r p-4 overflow-y-auto">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Éditeur Visuel</h2>
            <Badge variant="outline">{userPlan}</Badge>
          </div>

          {/* AI Suggestions */}
          {aiSuggestions.length > 0 && (
            <Card className="p-3">
              <h4 className="text-sm font-medium mb-2">💡 Suggestions IA</h4>
              <div className="space-y-1">
                {aiSuggestions.map((suggestion, i) => (
                  <p key={i} className="text-xs text-muted-foreground">
                    {suggestion}
                  </p>
                ))}
              </div>
            </Card>
          )}

          {/* Elements Library */}
          <div>
            <h3 className="font-medium mb-2">Éléments</h3>
            <div className="grid grid-cols-2 gap-2">
              {ELEMENT_TYPES.map((elementType) => {
                const Icon = elementType.icon;
                const isAvailable = elementType.plans.includes(userPlan);
                
                return (
                  <Button
                    key={elementType.type}
                    variant={isAvailable ? "outline" : "secondary"}
                    size="sm"
                    onClick={() => isAvailable && addElement(elementType.type as ElementType['type'])}
                    disabled={!isAvailable}
                    className="flex flex-col h-16 text-xs"
                    data-testid={`add-${elementType.type}`}
                  >
                    <Icon className="h-4 w-4 mb-1" />
                    {elementType.label}
                    {!isAvailable && (
                      <Badge variant="secondary" className="text-xs mt-1">PRO</Badge>
                    )}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Element Editor */}
          {selectedEl && (
            <div>
              <h3 className="font-medium mb-2">Propriétés</h3>
              <Card className="p-4">
                {renderElementEditor(selectedEl)}
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Main Editor */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b p-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Button
                variant={viewMode === 'desktop' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('desktop')}
              >
                <Monitor className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'tablet' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('tablet')}
              >
                <Tablet className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'mobile' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('mobile')}
              >
                <Smartphone className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="flex items-center space-x-2">
              <Label htmlFor="preview-mode" className="text-sm">Aperçu</Label>
              <Switch 
                id="preview-mode"
                checked={isPreview}
                onCheckedChange={setIsPreview}
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4 mr-2" />
              Prévisualiser
            </Button>
            <Button 
              onClick={() => onSave(elements)}
              size="sm"
              data-testid="save-design"
            >
              <Save className="h-4 w-4 mr-2" />
              Sauvegarder
            </Button>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 bg-gray-50 p-8 overflow-auto">
          <div className={`mx-auto bg-white shadow-lg rounded-lg min-h-96 ${getViewportClass()}`}>
            <DndContext
              collisionDetection={closestCorners}
              onDragEnd={handleDragEnd}
            >
              <div className="p-6 space-y-4">
                {elements.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Layout className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Ajoutez des éléments pour commencer</p>
                    <p className="text-sm">Utilisez la bibliothèque d'éléments à gauche</p>
                  </div>
                ) : (
                  elements.map((element) => (
                    <div
                      key={element.id}
                      className={`
                        border-2 border-transparent cursor-pointer transition-all
                        ${selectedElement === element.id ? 'border-primary' : 'hover:border-gray-300'}
                        ${isPreview ? 'border-transparent cursor-default' : ''}
                      `}
                      onClick={() => !isPreview && setSelectedElement(element.id)}
                    >
                      {renderElementPreview(element)}
                    </div>
                  ))
                )}
              </div>
              
              <DragOverlay>
                {draggedElement ? renderElementPreview(draggedElement) : null}
              </DragOverlay>
            </DndContext>
          </div>
        </div>
      </div>
    </div>
  );
}