import { useState, useEffect, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Brain, 
  Sparkles, 
  Globe, 
  Database, 
  Search,
  MessageSquare,
  Send,
  Lightbulb,
  Zap,
  Settings,
  Activity,
  Users,
  TrendingUp,
  BookOpen,
  ChevronRight,
  Loader2
} from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  context?: any;
}

interface AIServices {
  openai: boolean;
  gemini: boolean;
  anthropic: boolean;
  perplexity: boolean;
  slack: boolean;
  intelligent: boolean;
}

export default function IntelligentAssistant() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // States
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');
  const [memoryKey, setMemoryKey] = useState('');
  const [memoryData, setMemoryData] = useState('');
  
  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Données des services
  const { data: aiServices } = useQuery({
    queryKey: ['/api/ai/services'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/ai/services');
      return response.json();
    },
  });
  
  const { data: aiStats } = useQuery<any>({
    queryKey: ['/api/ai/intelligent/stats'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/ai/intelligent/stats');
      return response.json();
    },
    refetchInterval: 30000, // Actualiser toutes les 30 secondes
  });
  
  // Mutations
  const generateContentMutation = useMutation({
    mutationFn: async ({ prompt, context }: { prompt: string; context?: any }) => {
      const response = await apiRequest('POST', '/api/ai/intelligent/generate', { prompt, context });
      return response.json();
    },
    onSuccess: (data: any) => {
      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        type: 'ai',
        content: data.content || 'Contenu généré',
        timestamp: new Date(),
        context: data.context || {}
      };
      setMessages(prev => [...prev, aiMessage]);
      toast({
        title: "✨ Contenu généré !",
        description: "L'IA intelligente a créé votre contenu",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur IA",
        description: error.response?.data?.message || "Impossible de générer le contenu",
        variant: "destructive",
      });
    }
  });
  
  const searchInternetMutation = useMutation({
    mutationFn: async ({ query, domain }: { query: string; domain?: string }) => {
      const response = await apiRequest('POST', '/api/ai/search', { query, domain });
      return response.json();
    },
    onSuccess: (data: any) => {
      const aiMessage: Message = {
        id: `search-${Date.now()}`,
        type: 'ai',
        content: `🔍 **Résultats de recherche pour: "${data.query || searchQuery}"**\n\n${data.results || 'Aucun résultat trouvé'}`,
        timestamp: new Date(),
        context: { type: 'search', query: data.query || searchQuery }
      };
      setMessages(prev => [...prev, aiMessage]);
      toast({
        title: "🌐 Recherche effectuée !",
        description: "Informations récupérées depuis internet",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur recherche",
        description: error.response?.data?.message || "Impossible de rechercher",
        variant: "destructive",
      });
    }
  });
  
  const createSiteMutation = useMutation({
    mutationFn: async (businessDescription: string) => {
      const response = await apiRequest('POST', '/api/ai/create-complete-site', { businessDescription });
      return response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "🚀 Site créé automatiquement !",
        description: `Site "${data.site.title}" généré par l'IA`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/sites'] });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur création site",
        description: error.response?.data?.message || "Impossible de créer le site",
        variant: "destructive",
      });
    }
  });
  
  const saveMemoryMutation = useMutation({
    mutationFn: async ({ key, data }: { key: string; data: any }) => {
      const response = await apiRequest('POST', `/api/ai/memory/${key}`, { data });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "🧠 Mémoire sauvegardée !",
        description: "L'IA se souviendra de cette information",
      });
      setMemoryKey('');
      setMemoryData('');
    }
  });
  
  // Fonctions
  const sendMessage = async () => {
    if (!inputMessage.trim()) return;
    
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    // Détecter le type de requête et diriger vers le bon service
    if (inputMessage.toLowerCase().includes('recherche') || inputMessage.toLowerCase().includes('internet')) {
      const query = inputMessage.replace(/recherche|internet/gi, '').trim();
      if (query) {
        searchInternetMutation.mutate({ query });
      }
    } else {
      generateContentMutation.mutate({ prompt: inputMessage });
    }
    
    setInputMessage('');
  };
  
  const quickSearch = () => {
    if (!searchQuery.trim()) return;
    searchInternetMutation.mutate({ query: searchQuery });
    setSearchQuery('');
  };
  
  const createAutomaticSite = () => {
    if (!businessDescription.trim()) return;
    createSiteMutation.mutate(businessDescription);
    setBusinessDescription('');
  };
  
  const saveMemory = () => {
    if (!memoryKey.trim() || !memoryData.trim()) return;
    
    try {
      const data = JSON.parse(memoryData);
      saveMemoryMutation.mutate({ key: memoryKey, data });
    } catch {
      // Si ce n'est pas du JSON, sauvegarder comme texte
      saveMemoryMutation.mutate({ key: memoryKey, data: memoryData });
    }
  };
  
  // Auto-scroll vers le bas
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  // Messages d'exemple pour commencer
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          type: 'ai',
          content: `🤖 **Bonjour ! Je suis votre Assistant IA Intelligent.**

Je peux vous aider avec :
• 🧠 **Génération de contenu** avec mémoire et apprentissage
• 🌐 **Recherche internet** en temps réel
• 🚀 **Création automatique** de sites complets
• 💾 **Mémorisation** de vos préférences
• 🎯 **Optimisation** basée sur vos habitudes

**Services disponibles :** ${Object.entries(aiServices || {})
  .filter(([_, available]) => available)
  .map(([service, _]) => service.toUpperCase())
  .join(', ')}

Comment puis-je vous aider aujourd'hui ?`,
          timestamp: new Date(),
        }
      ]);
    }
  }, [aiServices]);
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-purple-600" />
            Assistant IA Intelligent
            <Badge variant="outline" className="ml-auto">
              {Object.values(aiServices || {}).filter(Boolean).length} services actifs
            </Badge>
          </CardTitle>
        </CardHeader>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Principal */}
        <div className="lg:col-span-2">
          <Card className="h-[600px] flex flex-col">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Conversation IA
              </CardTitle>
            </CardHeader>
            
            <CardContent className="flex-1 flex flex-col">
              <ScrollArea className="flex-1 pr-4 mb-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] p-3 rounded-lg ${
                          message.type === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 dark:bg-gray-800'
                        }`}
                      >
                        <div className="whitespace-pre-wrap">{message.content}</div>
                        <div className="text-xs opacity-70 mt-2">
                          {message.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  ))}
                  {(generateContentMutation.isPending || searchInternetMutation.isPending) && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-lg flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        L'IA réfléchit...
                      </div>
                    </div>
                  )}
                </div>
                <div ref={messagesEndRef} />
              </ScrollArea>
              
              <div className="flex gap-2">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Demandez à l'IA intelligente..."
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  className="flex-1"
                />
                <Button onClick={sendMessage} disabled={!inputMessage.trim()}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Panneau latéral */}
        <div className="space-y-6">
          {/* Statistiques */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Statistiques IA
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Mémoires</span>
                <Badge>{aiStats?.memoryEntries || 0}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Apprentissage</span>
                <Badge>{aiStats?.learningDataPoints || 0}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {Object.entries(aiServices || {}).map(([service, available]) => (
                  <div key={service} className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${available ? 'bg-green-500' : 'bg-gray-400'}`} />
                    <span className="text-xs capitalize">{service}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          
          {/* Actions rapides */}
          <Tabs defaultValue="search" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="search">
                <Search className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="create">
                <Sparkles className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="memory">
                <Database className="w-4 h-4" />
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="search" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Recherche Internet</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher sur internet..."
                    onKeyPress={(e) => e.key === 'Enter' && quickSearch()}
                  />
                  <Button 
                    onClick={quickSearch} 
                    disabled={!searchQuery.trim() || searchInternetMutation.isPending}
                    className="w-full"
                    size="sm"
                  >
                    <Globe className="w-4 h-4 mr-2" />
                    Rechercher
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="create" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Création Auto Site</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Textarea
                    value={businessDescription}
                    onChange={(e) => setBusinessDescription(e.target.value)}
                    placeholder="Décrivez votre business..."
                    rows={3}
                  />
                  <Button 
                    onClick={createAutomaticSite} 
                    disabled={!businessDescription.trim() || createSiteMutation.isPending}
                    className="w-full"
                    size="sm"
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    Créer Site Auto
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="memory" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Mémoire IA</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Input
                    value={memoryKey}
                    onChange={(e) => setMemoryKey(e.target.value)}
                    placeholder="Clé mémoire (ex: preferences)"
                  />
                  <Textarea
                    value={memoryData}
                    onChange={(e) => setMemoryData(e.target.value)}
                    placeholder="Données à mémoriser..."
                    rows={2}
                  />
                  <Button 
                    onClick={saveMemory} 
                    disabled={!memoryKey.trim() || !memoryData.trim() || saveMemoryMutation.isPending}
                    className="w-full"
                    size="sm"
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    Sauvegarder
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}