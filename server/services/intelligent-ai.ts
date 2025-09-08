import { openaiService } from "./openai";
import { geminiService } from "./gemini";
import { anthropicService } from "./anthropic";
import { perplexityService } from "./perplexity";
import { slackService } from "./slack";
import { storage } from "../storage";

// IA Intelligente avec mémoire, apprentissage temps réel et accès internet
export class IntelligentAI {
    private memory: Map<string, any> = new Map();
    private learningData: any[] = [];
    private lastUpdate: Date = new Date();
    
    constructor() {
        this.startMemoryMaintenance();
    }
    
    // MÉMOIRE PERSISTANTE
    async saveMemory(userId: string, key: string, data: any): Promise<void> {
        const memoryKey = `${userId}:${key}`;
        this.memory.set(memoryKey, {
            data,
            timestamp: new Date(),
            accessCount: (this.memory.get(memoryKey)?.accessCount || 0) + 1
        });
        
        // Sauvegarder en base de données pour persistance
        try {
            await storage.createChatConversation({
                userId,
                title: `Memory: ${key}`,
                context: JSON.stringify(data),
                metadata: { type: 'memory', key }
            });
        } catch (error) {
            console.error("Error saving memory to database:", error);
        }
    }
    
    async getMemory(userId: string, key: string): Promise<any> {
        const memoryKey = `${userId}:${key}`;
        const memory = this.memory.get(memoryKey);
        
        if (memory) {
            memory.accessCount++;
            memory.lastAccess = new Date();
            return memory.data;
        }
        
        // Essayer de récupérer depuis la base de données
        try {
            const conversations = await storage.getUserChatConversations(userId);
            const memoryConv = conversations.find(c => 
                c.metadata && 
                typeof c.metadata === 'object' && 
                'type' in c.metadata && 
                c.metadata.type === 'memory' && 
                'key' in c.metadata && 
                c.metadata.key === key
            );
            
            if (memoryConv && memoryConv.context) {
                const data = JSON.parse(memoryConv.context);
                this.memory.set(memoryKey, {
                    data,
                    timestamp: memoryConv.createdAt,
                    accessCount: 1,
                    lastAccess: new Date()
                });
                return data;
            }
        } catch (error) {
            console.error("Error retrieving memory from database:", error);
        }
        
        return null;
    }
    
    // APPRENTISSAGE TEMPS RÉEL
    async learn(userId: string, interaction: any): Promise<void> {
        const learningEntry = {
            userId,
            interaction,
            timestamp: new Date(),
            context: await this.getMemory(userId, 'current_context') || {}
        };
        
        this.learningData.push(learningEntry);
        
        // Limiter la mémoire d'apprentissage
        if (this.learningData.length > 1000) {
            this.learningData = this.learningData.slice(-500);
        }
        
        // Analyser les patterns d'apprentissage
        await this.analyzeUserPatterns(userId);
    }
    
    private async analyzeUserPatterns(userId: string): Promise<void> {
        const userInteractions = this.learningData.filter(l => l.userId === userId);
        
        if (userInteractions.length < 5) return;
        
        // Analyser les préférences utilisateur
        const preferences = this.extractPreferences(userInteractions);
        await this.saveMemory(userId, 'preferences', preferences);
        
        // Détecter les patterns de comportement
        const patterns = this.detectPatterns(userInteractions);
        await this.saveMemory(userId, 'behavioral_patterns', patterns);
    }
    
    private extractPreferences(interactions: any[]): any {
        const preferences = {
            contentStyle: 'professional',
            responseLength: 'medium',
            technicalLevel: 'intermediate',
            industries: [],
            features: []
        };
        
        // Analyser les interactions pour extraire les préférences
        interactions.forEach(interaction => {
            if (interaction.interaction.style) {
                preferences.contentStyle = interaction.interaction.style;
            }
            if (interaction.interaction.industry) {
                if (!preferences.industries.includes(interaction.interaction.industry)) {
                    preferences.industries.push(interaction.interaction.industry);
                }
            }
        });
        
        return preferences;
    }
    
    private detectPatterns(interactions: any[]): any {
        return {
            mostActiveTime: this.getMostActiveTime(interactions),
            preferredActions: this.getPreferredActions(interactions),
            responseQuality: this.calculateResponseQuality(interactions)
        };
    }
    
    private getMostActiveTime(interactions: any[]): string {
        const hours = interactions.map(i => new Date(i.timestamp).getHours());
        const hourCounts = hours.reduce((acc, hour) => {
            acc[hour] = (acc[hour] || 0) + 1;
            return acc;
        }, {} as any);
        
        const mostActiveHour = Object.keys(hourCounts).reduce((a, b) => 
            hourCounts[a] > hourCounts[b] ? a : b
        );
        
        return `${mostActiveHour}:00`;
    }
    
    private getPreferredActions(interactions: any[]): string[] {
        const actions = interactions.map(i => i.interaction.action).filter(Boolean);
        const actionCounts = actions.reduce((acc, action) => {
            acc[action] = (acc[action] || 0) + 1;
            return acc;
        }, {} as any);
        
        return Object.keys(actionCounts)
            .sort((a, b) => actionCounts[b] - actionCounts[a])
            .slice(0, 5);
    }
    
    private calculateResponseQuality(interactions: any[]): number {
        const ratings = interactions
            .map(i => i.interaction.rating)
            .filter(r => r !== undefined);
        
        if (ratings.length === 0) return 0.8; // Valeur par défaut
        
        return ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
    }
    
    // GÉNÉRATION INTELLIGENTE MULTI-IA
    async generateIntelligentContent(userId: string, prompt: string, context?: any): Promise<string> {
        // Récupérer les préférences utilisateur
        const preferences = await this.getMemory(userId, 'preferences') || {};
        const patterns = await this.getMemory(userId, 'behavioral_patterns') || {};
        
        // Enrichir avec recherche internet si nécessaire
        let internetContext = '';
        if (prompt.includes('tendance') || prompt.includes('actualité') || prompt.includes('récent')) {
            try {
                if (await perplexityService.isAvailable()) {
                    internetContext = await perplexityService.getLatestTrends(context?.industry || 'technology');
                }
            } catch (error) {
                console.error("Error getting internet context:", error);
            }
        }
        
        // Choisir le meilleur modèle IA selon le contexte
        const enhancedPrompt = this.enhancePrompt(prompt, preferences, patterns, internetContext);
        
        let result = '';
        
        // Essayer Anthropic pour du contenu avancé
        if (await anthropicService.isAvailable() && preferences.technicalLevel === 'advanced') {
            try {
                result = await anthropicService.generateAdvancedContent(enhancedPrompt, context);
            } catch (error) {
                console.error("Anthropic generation failed:", error);
            }
        }
        
        // Fallback vers Gemini
        if (!result && await geminiService.isAvailable()) {
            try {
                result = await geminiService.generateWebsiteContent(enhancedPrompt, preferences.contentStyle);
            } catch (error) {
                console.error("Gemini generation failed:", error);
            }
        }
        
        // Fallback final vers OpenAI
        if (!result) {
            try {
                result = await openaiService.generateContent(enhancedPrompt, context?.industry);
            } catch (error) {
                console.error("OpenAI generation failed:", error);
                result = "Erreur lors de la génération de contenu";
            }
        }
        
        // Enregistrer l'interaction pour l'apprentissage
        await this.learn(userId, {
            action: 'content_generation',
            prompt,
            result: result.substring(0, 100), // Échantillon pour l'analyse
            preferences,
            timestamp: new Date()
        });
        
        return result;
    }
    
    private enhancePrompt(prompt: string, preferences: any, patterns: any, internetContext: string): string {
        let enhanced = prompt;
        
        // Ajouter le style préféré
        if (preferences.contentStyle) {
            enhanced += `\n\nStyle souhaité: ${preferences.contentStyle}`;
        }
        
        // Ajouter le niveau technique
        if (preferences.technicalLevel) {
            enhanced += `\nNiveau technique: ${preferences.technicalLevel}`;
        }
        
        // Ajouter le contexte internet
        if (internetContext) {
            enhanced += `\n\nContexte récent: ${internetContext.substring(0, 300)}`;
        }
        
        // Ajouter les patterns comportementaux
        if (patterns.preferredActions) {
            enhanced += `\nActions préférées: ${patterns.preferredActions.join(', ')}`;
        }
        
        return enhanced;
    }
    
    // MAINTENANCE DE LA MÉMOIRE
    private startMemoryMaintenance(): void {
        setInterval(() => {
            this.cleanupMemory();
        }, 60000 * 60); // Toutes les heures
    }
    
    private cleanupMemory(): void {
        const now = new Date();
        const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 jours
        
        for (const [key, memory] of this.memory.entries()) {
            const age = now.getTime() - memory.timestamp.getTime();
            
            // Supprimer les mémoires anciennes peu utilisées
            if (age > maxAge && memory.accessCount < 5) {
                this.memory.delete(key);
            }
        }
        
        // Nettoyer les données d'apprentissage anciennes
        const cutoff = new Date(now.getTime() - maxAge);
        this.learningData = this.learningData.filter(l => l.timestamp > cutoff);
        
        console.log(`🧹 Mémoire IA nettoyée: ${this.memory.size} entrées, ${this.learningData.length} données d'apprentissage`);
    }
    
    // STATISTIQUES DE L'IA
    async getStats(): Promise<any> {
        return {
            memoryEntries: this.memory.size,
            learningDataPoints: this.learningData.length,
            lastUpdate: this.lastUpdate,
            availableServices: {
                openai: true, // Toujours disponible
                gemini: await geminiService.isAvailable(),
                anthropic: await anthropicService.isAvailable(),
                perplexity: await perplexityService.isAvailable(),
                slack: await slackService.isAvailable()
            }
        };
    }
    
    // CRÉATION AUTOMATIQUE DE SITES
    async createCompleteSite(userId: string, businessDescription: string): Promise<any> {
        try {
            // 1. Analyser le business avec l'IA
            const analysis = await this.analyzeBusinessNeed(businessDescription);
            
            // 2. Rechercher les tendances du secteur
            let marketInsights = '';
            if (await perplexityService.isAvailable()) {
                marketInsights = await perplexityService.getIndustryInsights(analysis.industry);
            }
            
            // 3. Générer le contenu complet
            const content = await this.generateCompleteSiteContent(userId, analysis, marketInsights);
            
            // 4. Créer la structure du site
            const siteStructure = this.createSiteStructure(content);
            
            // 5. Sauvegarder dans la base de données
            const site = await storage.createSite({
                userId,
                title: content.title,
                description: content.description,
                category: analysis.industry,
                htmlContent: siteStructure.html,
                cssContent: siteStructure.css,
                metadata: {
                    autoGenerated: true,
                    analysis,
                    marketInsights: marketInsights.substring(0, 500)
                }
            });
            
            // 6. Notifier via Slack si disponible
            if (await slackService.isAvailable()) {
                await slackService.sendSystemAlert(
                    `🤖 Site automatique créé: ${content.title} pour ${businessDescription}`,
                    'info'
                );
            }
            
            return {
                site,
                analysis,
                content,
                autoGenerated: true
            };
            
        } catch (error) {
            console.error("Error creating complete site:", error);
            throw new Error("Impossible de créer le site automatiquement");
        }
    }
    
    private async analyzeBusinessNeed(description: string): Promise<any> {
        const prompt = `Analyze this business description and extract key information:
"${description}"

Return JSON with: industry, target_audience, main_services, tone, color_scheme, key_features`;
        
        try {
            const result = await openaiService.generateContent(prompt, 'business_analysis');
            return JSON.parse(result);
        } catch (error) {
            // Fallback analysis
            return {
                industry: 'services',
                target_audience: 'general',
                main_services: ['service principal'],
                tone: 'professional',
                color_scheme: 'blue',
                key_features: ['contact', 'about', 'services']
            };
        }
    }
    
    private async generateCompleteSiteContent(userId: string, analysis: any, marketInsights: string): Promise<any> {
        const preferences = await this.getMemory(userId, 'preferences') || {};
        
        const content = {
            title: `${analysis.industry} Professionnel`,
            description: `Service ${analysis.industry} de qualité`,
            hero: await this.generateIntelligentContent(userId, `Create a compelling hero section for a ${analysis.industry} business`),
            about: await this.generateIntelligentContent(userId, `Write an about section for a ${analysis.industry} company`),
            services: await this.generateIntelligentContent(userId, `List and describe services for a ${analysis.industry} business`),
            contact: "Contactez-nous pour en savoir plus"
        };
        
        return content;
    }
    
    private createSiteStructure(content: any): { html: string, css: string } {
        const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${content.title}</title>
    <meta name="description" content="${content.description}">
</head>
<body>
    <header>
        <h1>${content.title}</h1>
        <nav>
            <a href="#accueil">Accueil</a>
            <a href="#services">Services</a>
            <a href="#a-propos">À propos</a>
            <a href="#contact">Contact</a>
        </nav>
    </header>
    
    <main>
        <section id="accueil" class="hero">
            ${content.hero}
        </section>
        
        <section id="services">
            <h2>Nos Services</h2>
            ${content.services}
        </section>
        
        <section id="a-propos">
            <h2>À propos</h2>
            ${content.about}
        </section>
        
        <section id="contact">
            <h2>Contact</h2>
            ${content.contact}
        </section>
    </main>
</body>
</html>
        `;
        
        const css = `
body { font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 0; }
header { background: #333; color: white; padding: 1rem; }
nav a { color: white; margin: 0 1rem; text-decoration: none; }
main { padding: 2rem; }
section { margin: 2rem 0; padding: 2rem; }
.hero { background: #f4f4f4; border-radius: 8px; }
h1, h2 { color: #333; }
        `;
        
        return { html, css };
    }
}

export const intelligentAI = new IntelligentAI();