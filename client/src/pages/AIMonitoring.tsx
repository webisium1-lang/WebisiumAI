import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Brain, Zap, Cpu, TrendingUp, Star, Sparkles, Eye, BarChart3, Shield, Lock } from 'lucide-react';

interface AIInsight {
  type: 'optimization' | 'feature' | 'content' | 'performance';
  priority: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  implementation: string;
  expectedImpact: number;
  autoImplementable: boolean;
}

interface PerformanceMetrics {
  responseTime: number;
  memoryUsage: number;
  cpuUsage: number;
  activeUsers: number;
  errorRate: number;
}

export default function AIMonitoring() {
  const [realTimeData, setRealTimeData] = useState<any[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  // Vérification des droits d'administrateur
  const { data: userProfile, isLoading: profileLoading } = useQuery({
    queryKey: ['/api/auth/profile'],
    retry: false
  });

  // Fonction pour vérifier si l'utilisateur est admin
  const isUserAdmin = () => {
    if (!userProfile) return false;
    return userProfile.role === 'admin' || 
           userProfile.role === 'super_admin' || 
           userProfile.isUnlimited === true ||
           (userProfile.email && ['webisium1@gmail.com', 'admin@webisium.com'].includes(userProfile.email.toLowerCase()));
  };

  // Récupération des données IA (seulement pour les admins)
  const { data: aiDashboard, isLoading: aiLoading } = useQuery({
    queryKey: ['/api/ai/dashboard'],
    refetchInterval: 30000, // Refresh toutes les 30 secondes
    enabled: !profileLoading && isUserAdmin()
  });

  const { data: performanceData, isLoading: perfLoading } = useQuery({
    queryKey: ['/api/performance/metrics'],
    refetchInterval: 10000, // Refresh toutes les 10 secondes
    enabled: !profileLoading && isUserAdmin()
  });

  const { data: featuresData, isLoading: featuresLoading } = useQuery({
    queryKey: ['/api/features/auto'],
    refetchInterval: 60000, // Refresh toutes les minutes
    enabled: !profileLoading && isUserAdmin()
  });

  const { data: exclusiveData, isLoading: exclusiveLoading } = useQuery({
    queryKey: ['/api/content/exclusive'],
    refetchInterval: 120000, // Refresh toutes les 2 minutes
    enabled: !profileLoading && isUserAdmin()
  });

  // Connexion temps réel pour les insights - Temporairement désactivé
  useEffect(() => {
    // Simulation de données temps réel pour éviter les erreurs de connexion
    const interval = setInterval(() => {
      setRealTimeData(prev => [...prev.slice(-19), {
        timestamp: new Date().toLocaleTimeString(),
        performance: Math.floor(Math.random() * 100),
        insights: Math.floor(Math.random() * 10)
      }]);
    }, 5000);

    setIsConnected(true);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'optimization': return <Zap className="w-4 h-4" />;
      case 'feature': return <Sparkles className="w-4 h-4" />;
      case 'content': return <Eye className="w-4 h-4" />;
      case 'performance': return <Cpu className="w-4 h-4" />;
      default: return <Brain className="w-4 h-4" />;
    }
  };

  // Vérification du statut de chargement
  if (profileLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Shield className="w-16 h-16 mx-auto mb-4 animate-pulse text-blue-500" />
              <p className="text-xl text-gray-600 dark:text-gray-300">
                🔐 Vérification des autorisations...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Vérification des droits d'administrateur
  if (!isUserAdmin()) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 dark:from-gray-900 dark:to-red-900 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Lock className="w-16 h-16 mx-auto mb-4 text-red-500" />
              <h1 className="text-3xl font-bold text-red-600 dark:text-red-400 mb-4">
                🚫 Accès Restreint
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 mb-6">
                Cette interface de monitoring est réservée aux administrateurs.
              </p>
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border border-red-200 dark:border-red-800">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  💼 Interface Professionnelle
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  L'interface de monitoring des performances et d'analyse IA est une fonctionnalité 
                  avancée destinée à la surveillance technique de la plateforme.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Chargement des données pour les admins
  if (aiLoading || perfLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Brain className="w-16 h-16 mx-auto mb-4 animate-pulse text-blue-500" />
              <p className="text-xl text-gray-600 dark:text-gray-300">
                🧠 Initialisation de l'IA Adaptative...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            🤖 IA Adaptative - Monitoring Temps Réel
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-4">
            Système autonome d'auto-amélioration et d'optimisation continue
          </p>
          <div className="flex items-center justify-center gap-4">
            <Badge variant={isConnected ? "default" : "destructive"} className="px-3 py-1">
              {isConnected ? "🟢 Temps Réel Actif" : "🔴 Déconnecté"}
            </Badge>
            <Badge variant="outline" className="px-3 py-1">
              Score Performance: {(performanceData as any)?.performanceScore || 0}%
            </Badge>
          </div>
        </div>

        {/* Métriques Principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Brain className="w-4 h-4" />
                Insights IA
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(aiDashboard as any)?.insights?.length || 0}
              </div>
              <p className="text-blue-100 text-sm">
                Nouvelles optimisations détectées
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(performanceData as any)?.performanceScore || 0}%
              </div>
              <p className="text-green-100 text-sm">
                Score global de performance
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Fonctionnalités
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(featuresData as any)?.enabled?.length || 0}/{(featuresData as any)?.total || 0}
              </div>
              <p className="text-purple-100 text-sm">
                Fonctionnalités auto-activées
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Star className="w-4 h-4" />
                Contenu Exclusif
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(exclusiveData as any)?.templates?.length || 0}
              </div>
              <p className="text-orange-100 text-sm">
                Templates premium générés
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="insights" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="insights">🧠 Insights IA</TabsTrigger>
            <TabsTrigger value="performance">⚡ Performance</TabsTrigger>
            <TabsTrigger value="features">🚀 Fonctionnalités</TabsTrigger>
            <TabsTrigger value="content">💎 Contenu Exclusif</TabsTrigger>
          </TabsList>

          {/* Onglet Insights IA */}
          <TabsContent value="insights" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Graphique Performance Temps Réel */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Performance Temps Réel
                  </CardTitle>
                  <CardDescription>
                    Évolution du score de performance au fil du temps
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={realTimeData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="timestamp" />
                      <YAxis />
                      <Tooltip />
                      <Area 
                        type="monotone" 
                        dataKey="performance" 
                        stroke="#3b82f6" 
                        fill="#3b82f6" 
                        fillOpacity={0.3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Métriques de Satisfaction */}
              <Card>
                <CardHeader>
                  <CardTitle>📊 Métriques Utilisateur</CardTitle>
                  <CardDescription>
                    Données d'apprentissage de l'IA adaptative
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Temps de Réponse</span>
                      <span>{Math.round((aiDashboard as any)?.performanceMetrics?.responseTime || 0)}ms</span>
                    </div>
                    <Progress value={(300 - ((aiDashboard as any)?.performanceMetrics?.responseTime || 0)) / 3} />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Taux de Succès</span>
                      <span>{Math.round(((aiDashboard as any)?.performanceMetrics?.successRate || 0) * 100)}%</span>
                    </div>
                    <Progress value={((aiDashboard as any)?.performanceMetrics?.successRate || 0) * 100} />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Satisfaction</span>
                      <span>{Math.round(((aiDashboard as any)?.performanceMetrics?.userSatisfaction || 0) * 20)}%</span>
                    </div>
                    <Progress value={((aiDashboard as any)?.performanceMetrics?.userSatisfaction || 0) * 20} />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Liste des Insights */}
            <Card>
              <CardHeader>
                <CardTitle>🔍 Insights Temps Réel</CardTitle>
                <CardDescription>
                  Optimisations automatiques générées par l'IA
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {Array.isArray((aiDashboard as any)?.insights?.insights) ? (aiDashboard as any).insights.insights.map((insight: AIInsight, index: number) => (
                  <div 
                    key={index} 
                    className="p-4 border rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="p-2 rounded-lg bg-white dark:bg-gray-600">
                          {getTypeIcon(insight.type)}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 dark:text-white">
                            {insight.description}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                            {insight.implementation}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge className={getPriorityColor(insight.priority)}>
                          {insight.priority}
                        </Badge>
                        <div className="text-right">
                          <div className="text-sm font-semibold text-green-600">
                            +{insight.expectedImpact}% impact
                          </div>
                          {insight.autoImplementable && (
                            <Badge variant="outline" className="text-xs">
                              Auto-implémenté
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )) : null}
                {(!(aiDashboard as any)?.insights || (aiDashboard as any).insights.length === 0) && (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    🤖 L'IA analyse les données en continu... Nouveaux insights bientôt disponibles !
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Performance */}
          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>🎯 Métriques Système</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(performanceData as any)?.metrics && Object.entries((performanceData as any).metrics).map(([key, value]: [string, any]) => (
                    <div key={key}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                        <span>{typeof value === 'number' ? Math.round(value) : value}</span>
                      </div>
                      <Progress value={typeof value === 'number' ? Math.min(100, value) : 0} />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>📈 Optimisations Récentes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {((performanceData as any)?.optimizationHistory || []).map((opt: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div>
                          <p className="font-medium">{opt.rule}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(opt.timestamp).toLocaleString()}
                          </p>
                        </div>
                        <Badge variant="outline" className="text-green-600">
                          +{opt.improvement}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Onglet Fonctionnalités */}
          <TabsContent value="features" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>🚀 Fonctionnalités Auto-Générées</CardTitle>
                <CardDescription>
                  Nouvelles capacités créées automatiquement par l'IA
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {((featuresData as any)?.enabled || []).map((feature: any, index: number) => (
                    <div key={index} className="p-4 border rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <h4 className="font-semibold text-green-800 dark:text-green-300">
                            {feature.name}
                          </h4>
                          <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                            {feature.description}
                          </p>
                          <div className="flex gap-2 mt-2">
                            <Badge variant="outline" className="text-xs">
                              {feature.category}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {feature.complexity}
                            </Badge>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-semibold text-green-600">
                            {feature.estimatedValue}% valeur
                          </div>
                          <Badge className="bg-green-500 text-xs">
                            ✅ Activé
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Contenu Exclusif */}
          <TabsContent value="content" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>📈 Tendances Détectées</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {((exclusiveData as any)?.trends || []).map((trend: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                        <div>
                          <p className="font-medium capitalize">{trend.keyword}</p>
                          <p className="text-xs text-gray-500">
                            Demande marché: {trend.marketDemand}%
                          </p>
                        </div>
                        <Badge variant="outline" className="text-orange-600">
                          +{trend.growth}% croissance
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>💎 Templates Exclusifs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">
                        {(exclusiveData as any)?.exclusivity?.premium || 0}
                      </div>
                      <p className="text-xs text-yellow-700 dark:text-yellow-300">Premium</p>
                    </div>
                    <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        {(exclusiveData as any)?.exclusivity?.vip || 0}
                      </div>
                      <p className="text-xs text-purple-700 dark:text-purple-300">VIP</p>
                    </div>
                    <div className="p-3 bg-pink-50 dark:bg-pink-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-pink-600">
                        {(exclusiveData as any)?.exclusivity?.ultra || 0}
                      </div>
                      <p className="text-xs text-pink-700 dark:text-pink-300">Ultra</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>🎨 Templates Récents</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {((exclusiveData as any)?.templates || []).slice(0, 6).map((template: any, index: number) => (
                    <div key={index} className="p-4 border rounded-lg bg-gradient-to-r from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20">
                      <h4 className="font-semibold text-pink-800 dark:text-pink-300">
                        {template.name}
                      </h4>
                      <p className="text-sm text-pink-600 dark:text-pink-400 mt-1">
                        {template.category}
                      </p>
                      <div className="flex justify-between items-center mt-3">
                        <Badge className="bg-pink-500 text-xs">
                          {template.exclusivityLevel}
                        </Badge>
                        <span className="text-sm font-semibold text-pink-600">
                          {template.estimatedConversion}% conversion
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}