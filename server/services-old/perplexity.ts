// Service Perplexity pour recherche internet en temps réel
export class PerplexityService {
    private apiKey: string;
    private baseUrl = 'https://api.perplexity.ai/chat/completions';
    
    constructor() {
        this.apiKey = process.env.PERPLEXITY_API_KEY || '';
    }
    
    async isAvailable(): Promise<boolean> {
        return !!this.apiKey && this.apiKey !== '';
    }
    
    async searchInternet(query: string, domain?: string): Promise<string> {
        if (!this.isAvailable()) {
            return "Service Perplexity non disponible - clé API manquante";
        }
        
        try {
            const response = await fetch(this.baseUrl, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: "llama-3.1-sonar-small-128k-online",
                    messages: [
                        {
                            role: "system",
                            content: "You are a helpful assistant that provides accurate, up-to-date information from the internet."
                        },
                        {
                            role: "user",
                            content: query
                        }
                    ],
                    max_tokens: 1000,
                    temperature: 0.2,
                    top_p: 0.9,
                    search_domain_filter: domain ? [domain] : undefined,
                    return_images: false,
                    return_related_questions: false,
                    search_recency_filter: "month",
                    top_k: 0,
                    stream: false,
                    presence_penalty: 0,
                    frequency_penalty: 1
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            return data.choices[0]?.message?.content || "No results found";
            
        } catch (error) {
            console.error("Perplexity search error:", error);
            return `Error searching: ${error}`;
        }
    }
    
    async getLatestTrends(industry: string): Promise<string> {
        const query = `Latest trends and developments in ${industry} industry 2025`;
        return this.searchInternet(query);
    }
    
    async researchCompetitors(businessType: string, location?: string): Promise<string> {
        const locationStr = location ? ` in ${location}` : '';
        const query = `Top ${businessType} companies${locationStr} market analysis competitive landscape`;
        return this.searchInternet(query);
    }
    
    async getIndustryInsights(industry: string): Promise<string> {
        const query = `${industry} industry insights market analysis opportunities challenges 2025`;
        return this.searchInternet(query);
    }
    
    async factCheck(statement: string): Promise<string> {
        const query = `Fact check verify: "${statement}"`;
        return this.searchInternet(query);
    }
    
    async getBusinessIdeas(niche: string): Promise<string> {
        const query = `Profitable business ideas opportunities ${niche} 2025 market demand`;
        return this.searchInternet(query);
    }
}

export const perplexityService = new PerplexityService();