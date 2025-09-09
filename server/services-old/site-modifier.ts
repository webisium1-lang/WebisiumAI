import { openaiService } from "./openai";
import { intelligentAI } from "./intelligent-ai";

// Service pour modifier les sites avec l'IA (style Wix)
export class SiteModifierService {
    
    // Modifier un site selon une demande en langage naturel
    async modifySite(prompt: string, currentHtml: string, currentCss: string, siteId: string): Promise<{htmlContent: string, cssContent: string}> {
        try {
            // Analyser la demande de modification
            const analysis = await this.analyzeModificationRequest(prompt);
            
            // Appliquer les modifications selon le type
            if (analysis.type === 'content') {
                return await this.modifyContent(prompt, currentHtml, currentCss);
            } else if (analysis.type === 'style') {
                return await this.modifyStyles(prompt, currentHtml, currentCss);
            } else if (analysis.type === 'layout') {
                return await this.modifyLayout(prompt, currentHtml, currentCss);
            } else {
                return await this.generalModification(prompt, currentHtml, currentCss);
            }
            
        } catch (error) {
            console.error('Erreur modification site:', error);
            throw new Error('Impossible de modifier le site');
        }
    }
    
    // Analyser le type de modification demandée
    private async analyzeModificationRequest(prompt: string): Promise<{type: string, elements: string[], action: string}> {
        const analysisPrompt = `Analysez cette demande de modification de site web et classifiez-la:
        
        Demande: "${prompt}"
        
        Répondez en JSON avec:
        - type: "content" | "style" | "layout" | "mixed"
        - elements: liste des éléments concernés
        - action: "modify" | "add" | "remove" | "replace"
        
        Exemples:
        - "Change la couleur en bleu" -> {"type": "style", "elements": ["background", "color"], "action": "modify"}
        - "Ajoute une section témoignages" -> {"type": "layout", "elements": ["section", "testimonials"], "action": "add"}
        - "Modifie le texte d'accueil" -> {"type": "content", "elements": ["hero", "text"], "action": "modify"}`;
        
        try {
            const result = await openaiService.generateContent(analysisPrompt, 'site_modification');
            return JSON.parse(result);
        } catch (error) {
            // Fallback simple
            return {
                type: 'mixed',
                elements: ['general'],
                action: 'modify'
            };
        }
    }
    
    // Modifier le contenu (textes)
    private async modifyContent(prompt: string, currentHtml: string, currentCss: string): Promise<{htmlContent: string, cssContent: string}> {
        const modificationPrompt = `Modifiez le contenu HTML selon cette demande: "${prompt}"
        
        HTML actuel:
        ${currentHtml}
        
        Instructions:
        - Modifiez uniquement le contenu textuel
        - Gardez la structure HTML existante
        - Assurez-vous que le HTML reste valide
        - Ne changez pas les classes CSS
        
        Retournez uniquement le nouveau HTML:`;
        
        const newHtml = await openaiService.generateContent(modificationPrompt, 'html_content');
        
        return {
            htmlContent: this.cleanHtmlResponse(newHtml),
            cssContent: currentCss
        };
    }
    
    // Modifier les styles (couleurs, polices, etc.)
    private async modifyStyles(prompt: string, currentHtml: string, currentCss: string): Promise<{htmlContent: string, cssContent: string}> {
        const modificationPrompt = `Modifiez le CSS selon cette demande: "${prompt}"
        
        CSS actuel:
        ${currentCss}
        
        HTML de référence:
        ${currentHtml}
        
        Instructions:
        - Modifiez uniquement les styles CSS
        - Gardez la structure CSS existante
        - Assurez-vous que le CSS reste valide
        - Utilisez des couleurs et polices modernes
        
        Retournez uniquement le nouveau CSS:`;
        
        const newCss = await openaiService.generateContent(modificationPrompt, 'css_styles');
        
        return {
            htmlContent: currentHtml,
            cssContent: this.cleanCssResponse(newCss)
        };
    }
    
    // Modifier la structure/layout
    private async modifyLayout(prompt: string, currentHtml: string, currentCss: string): Promise<{htmlContent: string, cssContent: string}> {
        const modificationPrompt = `Modifiez la structure et le layout selon cette demande: "${prompt}"
        
        HTML actuel:
        ${currentHtml}
        
        CSS actuel:
        ${currentCss}
        
        Instructions:
        - Ajoutez/supprimez/réorganisez les sections selon la demande
        - Gardez un design cohérent et moderne
        - Assurez-vous que le code reste valide
        - Adaptez le CSS aux nouvelles structures
        
        Retournez en JSON: {"html": "...", "css": "..."}`;
        
        const result = await openaiService.generateContent(modificationPrompt, 'layout_modification');
        
        try {
            const parsed = JSON.parse(result);
            return {
                htmlContent: this.cleanHtmlResponse(parsed.html),
                cssContent: this.cleanCssResponse(parsed.css)
            };
        } catch (error) {
            // Fallback: modification générale
            return await this.generalModification(prompt, currentHtml, currentCss);
        }
    }
    
    // Modification générale (mixte)
    private async generalModification(prompt: string, currentHtml: string, currentCss: string): Promise<{htmlContent: string, cssContent: string}> {
        const modificationPrompt = `Modifiez ce site web selon cette demande: "${prompt}"
        
        HTML actuel:
        ${currentHtml}
        
        CSS actuel:
        ${currentCss}
        
        Instructions:
        - Effectuez toutes les modifications demandées
        - Gardez un design professionnel et moderne
        - Assurez-vous que le code reste valide et responsive
        - Optimisez pour tous les écrans
        
        Retournez en JSON: {"html": "...", "css": "..."}`;
        
        const result = await openaiService.generateContent(modificationPrompt, 'general_modification');
        
        try {
            const parsed = JSON.parse(result);
            return {
                htmlContent: this.cleanHtmlResponse(parsed.html),
                cssContent: this.cleanCssResponse(parsed.css)
            };
        } catch (error) {
            // Si échec, retourner le contenu original
            console.error('Erreur modification générale:', error);
            return {
                htmlContent: currentHtml,
                cssContent: currentCss
            };
        }
    }
    
    // Ajouter une extension (formulaire contact, galerie, etc.)
    async addExtension(extensionId: string, currentHtml: string, currentCss: string): Promise<{htmlContent: string, cssContent: string}> {
        const extensions = {
            contact: {
                name: 'Formulaire de Contact',
                html: `
                <section id="contact" class="contact-section">
                    <div class="container">
                        <h2>Contactez-nous</h2>
                        <form class="contact-form">
                            <div class="form-group">
                                <input type="text" placeholder="Nom" required>
                                <input type="email" placeholder="Email" required>
                            </div>
                            <div class="form-group">
                                <input type="text" placeholder="Sujet" required>
                            </div>
                            <div class="form-group">
                                <textarea placeholder="Message" rows="5" required></textarea>
                            </div>
                            <button type="submit">Envoyer</button>
                        </form>
                    </div>
                </section>`,
                css: `
                .contact-section { padding: 80px 0; background: #f8f9fa; }
                .contact-form { max-width: 600px; margin: 0 auto; }
                .form-group { margin-bottom: 20px; }
                .form-group input, .form-group textarea { 
                    width: 100%; padding: 15px; border: 1px solid #ddd; 
                    border-radius: 8px; font-size: 16px; 
                }
                .contact-form button { 
                    background: #007bff; color: white; padding: 15px 30px; 
                    border: none; border-radius: 8px; cursor: pointer; 
                    font-size: 16px; width: 100%; 
                }
                .contact-form button:hover { background: #0056b3; }`
            },
            gallery: {
                name: 'Galerie Photos',
                html: `
                <section id="gallery" class="gallery-section">
                    <div class="container">
                        <h2>Galerie</h2>
                        <div class="gallery-grid">
                            <div class="gallery-item"><img src="https://picsum.photos/400/300?random=1" alt="Image 1"></div>
                            <div class="gallery-item"><img src="https://picsum.photos/400/300?random=2" alt="Image 2"></div>
                            <div class="gallery-item"><img src="https://picsum.photos/400/300?random=3" alt="Image 3"></div>
                            <div class="gallery-item"><img src="https://picsum.photos/400/300?random=4" alt="Image 4"></div>
                            <div class="gallery-item"><img src="https://picsum.photos/400/300?random=5" alt="Image 5"></div>
                            <div class="gallery-item"><img src="https://picsum.photos/400/300?random=6" alt="Image 6"></div>
                        </div>
                    </div>
                </section>`,
                css: `
                .gallery-section { padding: 80px 0; }
                .gallery-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; margin-top: 40px; }
                .gallery-item { border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); transition: transform 0.3s; }
                .gallery-item:hover { transform: translateY(-5px); }
                .gallery-item img { width: 100%; height: 250px; object-fit: cover; }`
            },
            testimonials: {
                name: 'Témoignages Clients',
                html: `
                <section id="testimonials" class="testimonials-section">
                    <div class="container">
                        <h2>Ce que disent nos clients</h2>
                        <div class="testimonials-grid">
                            <div class="testimonial">
                                <div class="testimonial-content">
                                    <p>"Service exceptionnel! Je recommande vivement."</p>
                                    <div class="testimonial-author">
                                        <img src="https://picsum.photos/60/60?random=person1" alt="Client">
                                        <div>
                                            <h4>Marie Dupont</h4>
                                            <span>Directrice Marketing</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="testimonial">
                                <div class="testimonial-content">
                                    <p>"Une équipe professionnelle et à l'écoute."</p>
                                    <div class="testimonial-author">
                                        <img src="https://picsum.photos/60/60?random=person2" alt="Client">
                                        <div>
                                            <h4>Jean Martin</h4>
                                            <span>CEO</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>`,
                css: `
                .testimonials-section { padding: 80px 0; background: #f8f9fa; }
                .testimonials-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 30px; margin-top: 40px; }
                .testimonial { background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
                .testimonial-author { display: flex; align-items: center; gap: 15px; margin-top: 20px; }
                .testimonial-author img { border-radius: 50%; }
                .testimonial-author h4 { margin: 0; }
                .testimonial-author span { color: #666; font-size: 14px; }`
            },
            team: {
                name: 'Équipe',
                html: `
                <section id="team" class="team-section">
                    <div class="container">
                        <h2>Notre Équipe</h2>
                        <div class="team-grid">
                            <div class="team-member">
                                <img src="https://picsum.photos/300/300?random=team1" alt="Membre équipe">
                                <h3>Alice Bernard</h3>
                                <p>Directrice Générale</p>
                            </div>
                            <div class="team-member">
                                <img src="https://picsum.photos/300/300?random=team2" alt="Membre équipe">
                                <h3>Thomas Leroy</h3>
                                <p>Directeur Technique</p>
                            </div>
                            <div class="team-member">
                                <img src="https://picsum.photos/300/300?random=team3" alt="Membre équipe">
                                <h3>Sophie Durand</h3>
                                <p>Responsable Marketing</p>
                            </div>
                        </div>
                    </div>
                </section>`,
                css: `
                .team-section { padding: 80px 0; }
                .team-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 30px; margin-top: 40px; }
                .team-member { text-align: center; }
                .team-member img { width: 200px; height: 200px; border-radius: 50%; object-fit: cover; margin-bottom: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
                .team-member h3 { margin: 0 0 10px 0; }
                .team-member p { color: #666; }`
            },
            shop: {
                name: 'Boutique E-commerce',
                html: `
                <section id="shop" class="shop-section">
                    <div class="container">
                        <h2>Notre Boutique</h2>
                        <div class="products-grid">
                            <div class="product">
                                <img src="https://picsum.photos/300/300?random=product1" alt="Produit">
                                <h3>Produit Premium</h3>
                                <p class="price">49,99 €</p>
                                <button class="buy-btn">Acheter</button>
                            </div>
                            <div class="product">
                                <img src="https://picsum.photos/300/300?random=product2" alt="Produit">
                                <h3>Produit Classique</h3>
                                <p class="price">29,99 €</p>
                                <button class="buy-btn">Acheter</button>
                            </div>
                            <div class="product">
                                <img src="https://picsum.photos/300/300?random=product3" alt="Produit">
                                <h3>Produit Essentiel</h3>
                                <p class="price">19,99 €</p>
                                <button class="buy-btn">Acheter</button>
                            </div>
                        </div>
                    </div>
                </section>`,
                css: `
                .shop-section { padding: 80px 0; background: #f8f9fa; }
                .products-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 30px; margin-top: 40px; }
                .product { background: white; padding: 20px; border-radius: 12px; text-align: center; box-shadow: 0 4px 15px rgba(0,0,0,0.1); transition: transform 0.3s; }
                .product:hover { transform: translateY(-5px); }
                .product img { width: 100%; height: 200px; object-fit: cover; border-radius: 8px; margin-bottom: 15px; }
                .product h3 { margin: 0 0 10px 0; }
                .price { font-size: 20px; font-weight: bold; color: #007bff; margin: 10px 0; }
                .buy-btn { background: #28a745; color: white; padding: 12px 24px; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; }
                .buy-btn:hover { background: #218838; }`
            },
            booking: {
                name: 'Système de Réservation',
                html: `
                <section id="booking" class="booking-section">
                    <div class="container">
                        <h2>Réservation</h2>
                        <form class="booking-form">
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Service</label>
                                    <select required>
                                        <option value="">Choisir un service</option>
                                        <option value="consultation">Consultation</option>
                                        <option value="formation">Formation</option>
                                        <option value="audit">Audit</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Date</label>
                                    <input type="date" required>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Heure</label>
                                    <select required>
                                        <option value="">Choisir une heure</option>
                                        <option value="09:00">09:00</option>
                                        <option value="10:00">10:00</option>
                                        <option value="11:00">11:00</option>
                                        <option value="14:00">14:00</option>
                                        <option value="15:00">15:00</option>
                                        <option value="16:00">16:00</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Nom</label>
                                    <input type="text" placeholder="Votre nom" required>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Email</label>
                                <input type="email" placeholder="votre@email.com" required>
                            </div>
                            <button type="submit">Réserver</button>
                        </form>
                    </div>
                </section>`,
                css: `
                .booking-section { padding: 80px 0; }
                .booking-form { max-width: 600px; margin: 0 auto; }
                .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
                .form-group { margin-bottom: 20px; }
                .form-group label { display: block; margin-bottom: 5px; font-weight: 500; }
                .form-group input, .form-group select { 
                    width: 100%; padding: 12px; border: 1px solid #ddd; 
                    border-radius: 8px; font-size: 16px; 
                }
                .booking-form button { 
                    background: #007bff; color: white; padding: 15px 30px; 
                    border: none; border-radius: 8px; cursor: pointer; 
                    font-size: 16px; width: 100%; margin-top: 20px; 
                }
                .booking-form button:hover { background: #0056b3; }
                @media (max-width: 768px) { .form-row { grid-template-columns: 1fr; } }`
            }
        };
        
        const extension = extensions[extensionId as keyof typeof extensions];
        if (!extension) {
            throw new Error('Extension non trouvée');
        }
        
        // Ajouter l'extension au site
        const newHtml = this.insertExtensionHtml(currentHtml, extension.html);
        const newCss = currentCss + '\n\n/* Extension: ' + extension.name + ' */\n' + extension.css;
        
        return {
            htmlContent: newHtml,
            cssContent: newCss
        };
    }
    
    // Insérer le HTML d'une extension dans le site
    private insertExtensionHtml(currentHtml: string, extensionHtml: string): string {
        // Chercher le </main> ou </body> pour insérer avant
        if (currentHtml.includes('</main>')) {
            return currentHtml.replace('</main>', extensionHtml + '\n</main>');
        } else if (currentHtml.includes('</body>')) {
            return currentHtml.replace('</body>', extensionHtml + '\n</body>');
        } else {
            // Ajouter à la fin
            return currentHtml + '\n' + extensionHtml;
        }
    }
    
    // Nettoyer les réponses HTML
    private cleanHtmlResponse(html: string): string {
        // Supprimer les blocs de code markdown
        let cleaned = html.replace(/```html\n?/g, '').replace(/```\n?/g, '').trim();
        
        // S'assurer qu'on a du HTML valide
        if (!cleaned.includes('<') || !cleaned.includes('>')) {
            return html; // Retourner l'original si pas de HTML détecté
        }
        
        return cleaned;
    }
    
    // Nettoyer les réponses CSS
    private cleanCssResponse(css: string): string {
        // Supprimer les blocs de code markdown
        let cleaned = css.replace(/```css\n?/g, '').replace(/```\n?/g, '').trim();
        
        // S'assurer qu'on a du CSS valide
        if (!cleaned.includes('{') || !cleaned.includes('}')) {
            return css; // Retourner l'original si pas de CSS détecté
        }
        
        return cleaned;
    }
}

export const siteModifier = new SiteModifierService();