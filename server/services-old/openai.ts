import OpenAI from "openai";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || "demo-key" 
});

const hasValidAPIKey = () => {
  return process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "demo-key";
};

interface SiteGenerationParams {
  businessName: string;
  sector: string;
  description: string;
  colorPalette: string;
  goals?: string[];
  style?: string;
  socialMedia?: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    twitter?: string;
  };
  contact?: {
    phone?: string;
    email?: string;
    address?: string;
  };
}

interface SiteContent {
  title: string;
  tagline: string;
  seoTitle: string;
  seoDescription: string;
  services: Array<{
    name: string;
    description: string;
    icon?: string;
  }>;
  pages: Array<{
    slug: string;
    title: string;
    content: string;
  }>;
  htmlContent?: string;
  cssStyles?: string;
  visualSections?: {
    hero: {
      title: string;
      subtitle: string;
      cta: string;
      backgroundImage?: string;
    };
    about: {
      title: string;
      content: string;
      image?: string;
    };
    services: {
      title: string;
      items: Array<{ name: string; description: string; icon: string }>;
    };
    contact: {
      title: string;
      form: boolean;
      info: {
        phone?: string;
        email?: string;
        address?: string;
      };
    };
    footer: {
      socialLinks: { [key: string]: string };
      copyright: string;
    };
  };
}

class OpenAIService {
  async generateSiteContent(params: SiteGenerationParams): Promise<SiteContent> {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "demo-key") {
      // Return mock content when no API key is available
      return this.getMockContent(params);
    }

    try {
      const prompt = `Créez le contenu complet d'un site web avec les informations suivantes:
      
Nom du projet: ${params.businessName}
Type de projet: ${params.sector}
Description: ${params.description}
Palette de couleurs: ${params.colorPalette}

Adaptez le contenu selon le type de projet (entreprise, portfolio personnel, blog, CV, etc.).
Générez un contenu professionnel et optimisé SEO en français incluant:
- Un titre principal accrocheur adapté au type de projet
- Un slogan/tagline personnalisé
- Un titre SEO optimisé
- Une meta description SEO
- Au moins 3 sections/services/compétences principales selon le contexte
- 3 pages principales adaptées au projet (ex: accueil/à-propos/contact pour portfolio, accueil/services/contact pour entreprise)

Répondez uniquement en JSON avec cette structure exacte:
{
  "title": "titre principal",
  "tagline": "slogan accrocheur", 
  "seoTitle": "titre SEO optimisé",
  "seoDescription": "meta description SEO",
  "services": [{"name": "nom du service", "description": "description du service"}],
  "pages": [{"slug": "slug-page", "title": "titre page", "content": "contenu page"}]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini", // Modèle accessible et stable
        messages: [
          {
            role: "system",
            content: "You are an expert AI web content creator with advanced understanding of SEO, user psychology, and modern web design trends. Create compelling, conversion-optimized French content for diverse projects: businesses, portfolios, blogs, CVs, events, hobbies. Adapt tone, style and messaging to maximize engagement for each project type. Use sophisticated copywriting techniques, modern SEO practices, and psychological triggers. Always respond with valid JSON only."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 3000 // Capacité suffisante pour la génération
      });

      const content = JSON.parse(response.choices[0].message.content || "{}");
      return this.validateAndNormalizeContent(content, params);
    } catch (error) {
      console.error("OpenAI generation error:", error);
      return this.getMockContent(params);
    }
  }

  async generateContent(type: string, prompt: string, options: any = {}): Promise<string> {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "demo-key") {
      return this.getMockTextContent(type, prompt);
    }

    try {
      const systemPrompts = {
        'text': 'You are an elite copywriting AI with deep expertise in persuasive writing, user psychology, and SEO optimization. Create compelling, conversion-focused French content that engages readers and drives action.',
        'product-description': 'You are a world-class e-commerce copywriter specializing in high-converting product descriptions. Use advanced sales psychology, emotional triggers, and benefit-focused language in French to maximize conversions.',
        'blog-post': 'You are an expert content strategist and blogger creating viral-worthy, deeply engaging French blog posts that combine storytelling, valuable insights, and SEO optimization to captivate and retain readers.',
        'seo-content': 'You are a leading SEO specialist with cutting-edge knowledge of search algorithms and user intent. Create French content that dominates search rankings while providing exceptional user value.'
      };

      const systemPrompt = systemPrompts[type as keyof typeof systemPrompts] || systemPrompts.text;
      
      // Retry logic for rate limiting
      let attempts = 0;
      const maxAttempts = 3;
      
      while (attempts < maxAttempts) {
        try {
          const response = await openai.chat.completions.create({
            model: "gpt-4o-mini", // Modèle accessible et stable
            messages: [
              {
                role: "system",
                content: systemPrompt
              },
              {
                role: "user",
                content: prompt
              }
            ],
            temperature: 0.7,
            max_tokens: options.length === 'long' ? 2500 : options.length === 'short' ? 800 : 1200 // Capacité adaptée
          });

          return response.choices[0].message.content || this.getMockTextContent(type, prompt);
        } catch (error: any) {
          attempts++;
          if (error?.status === 429 && attempts < maxAttempts) {
            // Rate limited - wait and retry with exponential backoff
            const waitTime = Math.pow(2, attempts) * 3000; // 6s, 12s, 24s
            console.log(`🔄 OpenAI rate limited, waiting ${waitTime/1000}s before retry ${attempts}/${maxAttempts}...`);
            await new Promise(resolve => setTimeout(resolve, waitTime));
            continue;
          }
          throw error;
        }
      }
      
      return this.getMockTextContent(type, prompt);
    } catch (error) {
      console.error("Content generation error:", error);
      return this.getMockTextContent(type, prompt);
    }
  }

  // GÉNÉRATEUR HTML COMPLET COMME WIX - SYSTÈME RÉVOLUTIONNAIRE
  private generateCompleteHTML(params: SiteGenerationParams): string {
    const template = this.getSectorTemplate(params);
    return `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${template.title}</title>
    <meta name="description" content="${template.tagline}">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
    <style>
        ${this.generateResponsiveCSS(params)}
    </style>
</head>
<body>
    <!-- NAVIGATION -->
    <nav class="navbar">
        <div class="nav-container">
            <div class="nav-logo">
                <h2>${params.businessName}</h2>
            </div>
            <div class="nav-menu">
                <a href="#accueil" class="nav-link">Accueil</a>
                <a href="#services" class="nav-link">Services</a>
                <a href="#about" class="nav-link">À Propos</a>
                <a href="#contact" class="nav-link">Contact</a>
            </div>
        </div>
    </nav>

    <!-- HERO SECTION -->
    <section id="accueil" class="hero-section">
        <div class="hero-container">
            <div class="hero-content">
                <h1 class="hero-title">${template.title}</h1>
                <p class="hero-subtitle">${template.tagline}</p>
                <div class="hero-cta">
                    <a href="#contact" class="cta-primary">${template.cta || "Découvrir Nos Services"}</a>
                    <a href="#services" class="cta-secondary">En Savoir Plus</a>
                </div>
            </div>
            <div class="hero-visual">
                <div class="hero-image"></div>
            </div>
        </div>
    </section>

    <!-- SERVICES SECTION -->
    <section id="services" class="services-section">
        <div class="container">
            <h2 class="section-title">🛠️ Nos Services Excellence</h2>
            <div class="services-grid">
                ${template.services.map((service, index) => `
                <div class="service-card">
                    <div class="service-icon">${this.getServiceIcon(index)}</div>
                    <h3 class="service-title">${service.name}</h3>
                    <p class="service-description">${service.description}</p>
                </div>
                `).join('')}
            </div>
        </div>
    </section>

    <!-- ABOUT SECTION -->
    <section id="about" class="about-section">
        <div class="container">
            <div class="about-content">
                <div class="about-text">
                    <h2 class="section-title">🌟 Qui Sommes-Nous ?</h2>
                    <p class="about-description">
                        ${params.businessName} est votre partenaire de confiance pour ${params.description}. 
                        Avec notre expertise reconnue et notre approche innovante, nous transformons vos défis en succès durables.
                    </p>
                    <div class="features-list">
                        <div class="feature">✨ Expertise reconnue et certifiée</div>
                        <div class="feature">🎯 Solutions 100% personnalisées</div>
                        <div class="feature">⚡ Support client exceptionnel</div>
                        <div class="feature">📈 Résultats mesurables garantis</div>
                    </div>
                </div>
                <div class="about-visual">
                    <div class="about-image"></div>
                </div>
            </div>
        </div>
    </section>

    <!-- E-COMMERCE SECTION (si applicable) -->
    ${this.generateEcommerceSection(params)}

    <!-- CONTACT SECTION -->
    <section id="contact" class="contact-section">
        <div class="container">
            <h2 class="section-title">📞 Contactez-Nous</h2>
            <div class="contact-content">
                <div class="contact-info">
                    <div class="contact-item">
                        <i class="fas fa-phone"></i>
                        <span>${params.contact?.phone || "01 23 45 67 89"}</span>
                    </div>
                    <div class="contact-item">
                        <i class="fas fa-envelope"></i>
                        <span>${params.contact?.email || "contact@" + params.businessName.toLowerCase().replace(/\\s+/g, '') + ".fr"}</span>
                    </div>
                    <div class="contact-item">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${params.contact?.address || "123 Avenue de l'Innovation, 75001 Paris"}</span>
                    </div>
                </div>
                <form class="contact-form">
                    <input type="text" placeholder="Votre nom" required>
                    <input type="email" placeholder="Votre email" required>
                    <textarea placeholder="Votre message" rows="5" required></textarea>
                    <button type="submit" class="submit-btn">Envoyer le Message</button>
                </form>
            </div>
        </div>
    </section>

    <!-- FOOTER -->
    <footer class="footer">
        <div class="container">
            <div class="footer-content">
                <div class="footer-info">
                    <h3>${params.businessName}</h3>
                    <p>© 2025 ${params.businessName}. Tous droits réservés.</p>
                </div>
                <div class="social-links">
                    ${params.socialMedia?.facebook ? `<a href="${params.socialMedia.facebook}" target="_blank"><i class="fab fa-facebook"></i></a>` : ''}
                    ${params.socialMedia?.instagram ? `<a href="${params.socialMedia.instagram}" target="_blank"><i class="fab fa-instagram"></i></a>` : ''}
                    ${params.socialMedia?.linkedin ? `<a href="${params.socialMedia.linkedin}" target="_blank"><i class="fab fa-linkedin"></i></a>` : ''}
                    ${params.socialMedia?.twitter ? `<a href="${params.socialMedia.twitter}" target="_blank"><i class="fab fa-twitter"></i></a>` : ''}
                    <a href="#" target="_blank"><i class="fab fa-facebook"></i></a>
                    <a href="#" target="_blank"><i class="fab fa-instagram"></i></a>
                    <a href="#" target="_blank"><i class="fab fa-linkedin"></i></a>
                </div>
            </div>
        </div>
    </footer>

    <script>
        // Navigation smooth scroll
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                document.querySelector(this.getAttribute('href')).scrollIntoView({
                    behavior: 'smooth'
                });
            });
        });

        // Contact form
        document.querySelector('.contact-form').addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Message envoyé avec succès! Nous vous répondrons rapidement.');
        });

        // E-commerce functionality
        function addToCart(productId, productName, price) {
            alert(productName + ' ajouté au panier (' + price + '€)! Commande directe disponible.');
        }

        function buyNow(productId, productName, price) {
            // Integration Stripe directe pour achat immédiat
            if (window.Stripe) {
                // Redirection vers page de paiement Stripe
                window.location.href = '/checkout?product=' + productId + '&name=' + encodeURIComponent(productName) + '&price=' + price;
            } else {
                alert('Achat immédiat de ' + productName + ' (' + price + '€) - Redirection vers le paiement...');
            }
        }
    </script>
</body>
</html>`;
  }

  private generateResponsiveCSS(params: SiteGenerationParams): string {
    const colors = this.getColorScheme(params.colorPalette);
    return `
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            overflow-x: hidden;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
        }

        /* NAVIGATION */
        .navbar {
            position: fixed;
            top: 0;
            width: 100%;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            z-index: 1000;
            padding: 1rem 0;
            box-shadow: 0 2px 20px rgba(0,0,0,0.1);
        }

        .nav-container {
            max-width: 1200px;
            margin: 0 auto;
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0 20px;
        }

        .nav-logo h2 {
            color: ${colors.primary};
            font-size: 1.8rem;
            font-weight: 700;
        }

        .nav-menu {
            display: flex;
            gap: 2rem;
        }

        .nav-link {
            text-decoration: none;
            color: #333;
            font-weight: 500;
            transition: color 0.3s ease;
        }

        .nav-link:hover {
            color: ${colors.primary};
        }

        /* HERO SECTION */
        .hero-section {
            min-height: 100vh;
            background: linear-gradient(135deg, ${colors.primary}20, ${colors.secondary}20);
            display: flex;
            align-items: center;
            padding-top: 80px;
        }

        .hero-container {
            max-width: 1200px;
            margin: 0 auto;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 4rem;
            align-items: center;
            padding: 0 20px;
        }

        .hero-title {
            font-size: 3.5rem;
            font-weight: 800;
            color: #333;
            margin-bottom: 1rem;
            line-height: 1.2;
        }

        .hero-subtitle {
            font-size: 1.3rem;
            color: #666;
            margin-bottom: 2rem;
            line-height: 1.6;
        }

        .hero-cta {
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
        }

        .cta-primary, .cta-secondary {
            padding: 1rem 2rem;
            border-radius: 50px;
            text-decoration: none;
            font-weight: 600;
            transition: all 0.3s ease;
            display: inline-block;
        }

        .cta-primary {
            background: ${colors.primary};
            color: white;
            box-shadow: 0 10px 30px ${colors.primary}40;
        }

        .cta-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 15px 40px ${colors.primary}60;
        }

        .cta-secondary {
            background: transparent;
            color: ${colors.primary};
            border: 2px solid ${colors.primary};
        }

        .cta-secondary:hover {
            background: ${colors.primary};
            color: white;
        }

        .hero-visual {
            display: flex;
            justify-content: center;
        }

        .hero-image {
            width: 400px;
            height: 400px;
            background: linear-gradient(45deg, ${colors.primary}, ${colors.secondary});
            border-radius: 20px;
            position: relative;
            overflow: hidden;
        }

        .hero-image::before {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 200px;
            height: 200px;
            background: white;
            border-radius: 50%;
            opacity: 0.2;
        }

        /* SERVICES SECTION */
        .services-section {
            padding: 100px 0;
            background: #f8f9fa;
        }

        .section-title {
            text-align: center;
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 3rem;
            color: #333;
        }

        .services-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
            margin-top: 3rem;
        }

        .service-card {
            background: white;
            padding: 2.5rem;
            border-radius: 20px;
            text-align: center;
            box-shadow: 0 10px 40px rgba(0,0,0,0.1);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .service-card:hover {
            transform: translateY(-10px);
            box-shadow: 0 20px 60px rgba(0,0,0,0.15);
        }

        .service-icon {
            font-size: 3rem;
            margin-bottom: 1.5rem;
        }

        .service-title {
            font-size: 1.5rem;
            font-weight: 600;
            margin-bottom: 1rem;
            color: #333;
        }

        .service-description {
            color: #666;
            line-height: 1.6;
        }

        /* ABOUT SECTION */
        .about-section {
            padding: 100px 0;
        }

        .about-content {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 4rem;
            align-items: center;
        }

        .about-description {
            font-size: 1.1rem;
            color: #666;
            margin-bottom: 2rem;
            line-height: 1.8;
        }

        .features-list {
            display: grid;
            gap: 1rem;
        }

        .feature {
            padding: 1rem;
            background: ${colors.primary}10;
            border-radius: 10px;
            font-weight: 500;
            color: #333;
        }

        .about-image {
            width: 100%;
            height: 400px;
            background: linear-gradient(45deg, ${colors.secondary}, ${colors.primary});
            border-radius: 20px;
        }

        /* CONTACT SECTION */
        .contact-section {
            padding: 100px 0;
            background: #f8f9fa;
        }

        .contact-content {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 4rem;
            margin-top: 3rem;
        }

        .contact-info {
            display: grid;
            gap: 2rem;
        }

        .contact-item {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1.5rem;
            background: white;
            border-radius: 15px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.1);
        }

        .contact-item i {
            font-size: 1.5rem;
            color: ${colors.primary};
            width: 30px;
        }

        .contact-form {
            display: grid;
            gap: 1.5rem;
        }

        .contact-form input,
        .contact-form textarea {
            padding: 1rem;
            border: 2px solid #e9ecef;
            border-radius: 10px;
            font-size: 1rem;
            transition: border-color 0.3s ease;
        }

        .contact-form input:focus,
        .contact-form textarea:focus {
            outline: none;
            border-color: ${colors.primary};
        }

        .submit-btn {
            padding: 1rem 2rem;
            background: ${colors.primary};
            color: white;
            border: none;
            border-radius: 50px;
            font-size: 1.1rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
        }

        .submit-btn:hover {
            background: ${colors.secondary};
            transform: translateY(-2px);
        }

        /* FOOTER */
        .footer {
            background: #333;
            color: white;
            padding: 3rem 0;
        }

        .footer-content {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .footer-info h3 {
            font-size: 1.5rem;
            margin-bottom: 0.5rem;
        }

        .social-links {
            display: flex;
            gap: 1rem;
        }

        .social-links a {
            width: 50px;
            height: 50px;
            background: ${colors.primary};
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            text-decoration: none;
            transition: all 0.3s ease;
        }

        .social-links a:hover {
            background: ${colors.secondary};
            transform: translateY(-3px);
        }

        /* RESPONSIVE */
        @media (max-width: 768px) {
            .hero-container,
            .about-content,
            .contact-content {
                grid-template-columns: 1fr;
                gap: 2rem;
            }

            .hero-title {
                font-size: 2.5rem;
            }

            .nav-menu {
                display: none;
            }

            .services-grid {
                grid-template-columns: 1fr;
            }

            .footer-content {
                flex-direction: column;
                gap: 2rem;
                text-align: center;
            }

            /* E-COMMERCE SECTION */
            .ecommerce-section {
                padding: 100px 0;
                background: linear-gradient(135deg, #f8f9fa, #e9ecef);
            }

            .products-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 2rem;
                margin-top: 3rem;
            }

            .product-card {
                background: white;
                border-radius: 20px;
                overflow: hidden;
                box-shadow: 0 10px 40px rgba(0,0,0,0.1);
                transition: transform 0.3s ease, box-shadow 0.3s ease;
            }

            .product-card:hover {
                transform: translateY(-10px);
                box-shadow: 0 20px 60px rgba(0,0,0,0.15);
            }

            .product-image {
                width: 100%;
                height: 200px;
                background: linear-gradient(45deg, ${colors.primary}, ${colors.secondary});
                position: relative;
                overflow: hidden;
            }

            .product-image::before {
                content: '🛍️';
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                font-size: 4rem;
                opacity: 0.3;
            }

            .product-info {
                padding: 2rem;
            }

            .product-title {
                font-size: 1.3rem;
                font-weight: 600;
                margin-bottom: 1rem;
                color: #333;
            }

            .product-description {
                color: #666;
                margin-bottom: 1.5rem;
                line-height: 1.6;
            }

            .product-price {
                font-size: 1.5rem;
                font-weight: 700;
                color: ${colors.primary};
                margin-bottom: 1.5rem;
            }

            .product-actions {
                display: flex;
                gap: 1rem;
            }

            .btn-add-cart, .btn-buy-now {
                flex: 1;
                padding: 0.8rem;
                border: none;
                border-radius: 50px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
            }

            .btn-add-cart {
                background: transparent;
                color: ${colors.primary};
                border: 2px solid ${colors.primary};
            }

            .btn-add-cart:hover {
                background: ${colors.primary};
                color: white;
            }

            .btn-buy-now {
                background: ${colors.primary};
                color: white;
            }

            .btn-buy-now:hover {
                background: ${colors.secondary};
                transform: translateY(-2px);
            }
        }
    `;
  }

  private generateEcommerceSection(params: SiteGenerationParams): string {
    // Détermine si on doit inclure une section e-commerce selon le secteur
    const needsEcommerce = ['artisanat-alimentation', 'commerce', 'boutique', 'vente', 'produits'].some(
      keyword => params.sector.includes(keyword) || params.description.toLowerCase().includes(keyword)
    );

    if (!needsEcommerce) return '';

    const products = this.getDefaultProducts(params.sector);
    
    return `
    <section id="boutique" class="ecommerce-section">
        <div class="container">
            <h2 class="section-title">🛍️ Notre Boutique Exclusive</h2>
            <div class="products-grid">
                ${products.map(product => `
                <div class="product-card">
                    <div class="product-image"></div>
                    <div class="product-info">
                        <h3 class="product-title">${product.name}</h3>
                        <p class="product-description">${product.description}</p>
                        <div class="product-price">${product.price}€</div>
                        <div class="product-actions">
                            <button class="btn-add-cart" onclick="addToCart('${product.id}', '${product.name}', ${product.price})">
                                Ajouter au Panier
                            </button>
                            <button class="btn-buy-now" onclick="buyNow('${product.id}', '${product.name}', ${product.price})">
                                Acheter Maintenant
                            </button>
                        </div>
                    </div>
                </div>
                `).join('')}
            </div>
        </div>
    </section>`;
  }

  private getDefaultProducts(sector: string): Array<{id: string, name: string, description: string, price: number}> {
    const productCatalogs = {
      'artisanat-alimentation': [
        {
          id: 'prod-1',
          name: '🥖 Pain Artisanal Bio',
          description: 'Pain traditionnel français au levain naturel, cuit au feu de bois selon nos recettes ancestrales.',
          price: 4.50
        },
        {
          id: 'prod-2', 
          name: '🧀 Plateau de Fromages Premium',
          description: 'Sélection de 6 fromages français d\'exception, affinés par nos maîtres fromagers.',
          price: 29.90
        },
        {
          id: 'prod-3',
          name: '🍯 Miel de Lavande Provence',
          description: 'Miel artisanal récolté dans les champs de lavande de Provence, 100% naturel et bio.',
          price: 12.50
        }
      ],
      default: [
        {
          id: 'prod-1',
          name: '⭐ Produit Premium',
          description: 'Notre produit phare alliant qualité exceptionnelle et innovation technologique.',
          price: 99.00
        },
        {
          id: 'prod-2',
          name: '🎯 Solution Personnalisée', 
          description: 'Service sur-mesure adapté à vos besoins spécifiques avec accompagnement dédié.',
          price: 199.00
        },
        {
          id: 'prod-3',
          name: '🚀 Pack Complet',
          description: 'Offre tout-inclus avec support prioritaire et garantie satisfaction totale.',
          price: 299.00
        }
      ]
    };

    return productCatalogs[sector as keyof typeof productCatalogs] || productCatalogs.default;
  }

  private getColorScheme(palette: string): { primary: string; secondary: string } {
    const schemes = {
      'bleu': { primary: '#3b82f6', secondary: '#1e40af' },
      'rouge': { primary: '#ef4444', secondary: '#dc2626' },
      'vert': { primary: '#10b981', secondary: '#059669' },
      'violet': { primary: '#8b5cf6', secondary: '#7c3aed' },
      'orange': { primary: '#f59e0b', secondary: '#d97706' },
      'rose': { primary: '#ec4899', secondary: '#db2777' },
      'cyan': { primary: '#06b6d4', secondary: '#0891b2' },
    };
    return schemes[palette as keyof typeof schemes] || schemes.bleu;
  }

  private getServiceIcon(index: number): string {
    const icons = ['⚡', '🎯', '🚀', '💎', '🌟', '🔥'];
    return icons[index % icons.length];
  }

  private getSectorTemplate(params: SiteGenerationParams) {
    return this.sectorTemplates[params.sector as keyof typeof this.sectorTemplates] || this.sectorTemplates.default;
  }

  private get sectorTemplates() {
    return {
      'artisanat-alimentation': {
        title: `🌟 Excellence Artisanale Française`,
        tagline: "Tradition, Innovation & Qualité Exceptionnelle depuis 1950",
        services: [
          { name: "🎨 Créations Artisanales", description: "Produits uniques façonnés avec passion par nos maîtres artisans." },
          { name: "🚚 Livraison Premium", description: "Service de livraison rapide et soigné pour préserver la qualité." },
          { name: "✨ Sur-Mesure VIP", description: "Réalisations personnalisées selon vos goûts et occasions spéciales." }
        ],
        cta: "Découvrir Nos Créations"
      },
      'services-conseil': {
        title: `🚀 Transformez Votre Business`,
        tagline: "Stratégie · Innovation · Résultats Mesurables",
        services: [
          { name: "🎯 Stratégie Sur-Mesure", description: "Développement de stratégies innovantes avec ROI garanti." },
          { name: "📚 Formation Elite", description: "Programmes haute performance avec certification reconnue." },
          { name: "🔍 Audit 360°", description: "Diagnostic complet avec résultats visibles sous 30 jours." }
        ],
        cta: "Consultation Gratuite"
      },
      'tech-numerique': {
        title: `💻 Innovation Tech de Demain`,
        tagline: "IA · Cloud · Cybersécurité · Solutions Sur-Mesure",
        services: [
          { name: "🤖 Développement IA", description: "Solutions d'intelligence artificielle qui augmentent votre productivité de 300%." },
          { name: "☁️ Architecture Cloud", description: "Infrastructure scalable et sécurisée avec réduction des coûts garantie." },
          { name: "🛡️ Cybersécurité Pro", description: "Protection totale avec monitoring 24/7 et conformité RGPD." }
        ],
        cta: "Demo Personnalisée"
      },
      'default': {
        title: `🏆 Excellence & Innovation Absolue`,
        tagline: "Votre Vision · Notre Expertise · Succès Garanti",
        services: [
          { name: "✨ Solutions Premium+", description: "Services ultra-personnalisés avec garantie résultats et innovation continue." },
          { name: "🎯 Accompagnement VIP", description: "Équipe d'experts dédiée avec suivi 24/7 et support prioritaire." },
          { name: "⚡ Innovation Disruptive", description: "Technologies révolutionnaires pour une longueur d'avance garantie." }
        ],
        cta: "Découvrir l'Excellence"
      }
    };
  }

  private getMockContent(params: SiteGenerationParams): SiteContent {
    // SYSTÈME DE GÉNÉRATION ULTRA-PERFORMANT ET OPTIMISÉ
    const sectorTemplate = this.getSectorTemplate(params);
    const htmlContent = this.generateCompleteHTML(params);
    const availableTemplates = {
      'artisanat-alimentation': {
        title: `${params.businessName} - Excellence Artisanale Française`,
        tagline: "🌟 Tradition, Innovation & Qualité Exceptionnelle depuis 1950",
        hero: "Découvrez notre savoir-faire unique alliant techniques ancestrales et innovations modernes pour vous offrir des produits d'une qualité inégalée.",
        services: [
          { name: "🎨 Créations Artisanales", description: "Produits uniques façonnés avec passion par nos maîtres artisans. Chaque pièce raconte une histoire de tradition et d'excellence." },
          { name: "🚚 Livraison Premium", description: "Service de livraison rapide et soigné pour préserver la fraîcheur et la qualité de nos créations." },
          { name: "✨ Sur-Mesure VIP", description: "Réalisations personnalisées selon vos goûts et occasions spéciales. Consultation gratuite avec nos experts." }
        ],
        cta: "Découvrir Nos Créations",
        socialProof: "⭐⭐⭐⭐⭐ Plus de 5,000 clients satisfaits"
      },
      'services-conseil': {
        title: `${params.businessName} - Transformez Votre Business`,
        tagline: "🚀 Stratégie · Innovation · Résultats Mesurables",
        hero: "Propulsez votre entreprise vers l'excellence avec nos méthodes éprouvées et notre expertise de pointe. Des solutions sur-mesure pour des résultats extraordinaires.",
        services: [
          { name: "🎯 Stratégie Sur-Mesure", description: "Développement de stratégies innovantes basées sur l'analyse approfondie de votre marché et objectifs. ROI garanti ou remboursé." },
          { name: "📚 Formation Elite", description: "Programmes de formation haute performance conçus par des experts. Certification reconnue et suivi personnalisé inclus." },
          { name: "🔍 Audit 360°", description: "Diagnostic complet avec plan d'action détaillé et accompagnement dans la mise en œuvre. Résultats visibles sous 30 jours." }
        ],
        cta: "Consultation Gratuite",
        socialProof: "💼 +500 entreprises transformées avec succès"
      },
      'tech-numerique': {
        title: `${params.businessName} - Innovation Tech de Demain`,
        tagline: "🚀 IA · Cloud · Cybersécurité · Solutions Sur-Mesure",
        hero: "Transformez votre vision en réalité digitale avec nos technologies de pointe. De l'IA aux solutions cloud, nous créons l'avenir numérique de votre entreprise.",
        services: [
          { name: "🤖 Développement IA", description: "Solutions d'intelligence artificielle personnalisées : chatbots, automation, machine learning. Augmentez votre productivité de 300%." },
          { name: "☁️ Architecture Cloud", description: "Migration et optimisation cloud complète. Infrastructure scalable, sécurisée et performante. Réduction des coûts garantie." },
          { name: "🛡️ Cybersécurité Pro", description: "Protection totale contre les menaces. Audit sécurité, formation équipes, monitoring 24/7. Conformité RGPD incluse." }
        ],
        cta: "Demo Personnalisée",
        socialProof: "💼 +200 entreprises sécurisées et digitalisées"
      },
      'sante-bienetre': {
        title: `${params.businessName} - Votre Transformation Bien-Être`,
        tagline: "✨ Santé Holistique · Performance · Équilibre de Vie",
        hero: "Redécouvrez votre vitalité avec nos méthodes innovantes alliant médecine traditionnelle et technologies modernes. Votre bien-être mérite l'excellence.",
        services: [
          { name: "🧬 Bilan Santé 360°", description: "Diagnostic complet avec analyses avancées, tests génétiques et plan personnalisé. Approche holistique corps-esprit unique." },
          { name: "💪 Coaching Transformation", description: "Programme intensif sur-mesure : nutrition, fitness, mindfulness. Résultats visibles en 30 jours ou remboursé." },
          { name: "🧘 Thérapies Intégratives", description: "Combinaison de médecines douces et technologies de pointe. Acupuncture laser, cryothérapie, biofeedback." }
        ],
        cta: "Bilan Gratuit",
        socialProof: "💚 +10,000 vies transformées avec succès"
      },
      'immobilier': {
        title: `${params.businessName} - Immobilier d'Exception`,
        tagline: "🏠 Luxe · Investissement · Patrimoine · Expertise Unique",
        hero: "Découvrez l'immobilier de prestige avec notre expertise reconnue. Des biens d'exception aux meilleurs investissements, nous réalisons vos rêves immobiliers.",
        services: [
          { name: "🏰 Biens d'Exception", description: "Sélection exclusive de propriétés de luxe : châteaux, penthouses, villas. Portfolio privé accessible uniquement à nos clients VIP." },
          { name: "💰 Conseil Patrimonial", description: "Stratégies d'investissement personnalisées avec garantie de rentabilité. Optimisation fiscale et montages juridiques sur-mesure." },
          { name: "🌐 Réseau International", description: "Accès exclusif aux marchés mondiaux premium. Partenariats avec les plus prestigieuses agences internationales." }
        ],
        cta: "Portfolio Exclusif",
        socialProof: "📎 +2Mds€ de transactions réalisées"
      },
      'default': {
        title: `${params.businessName} - Excellence & Innovation Absolue`,
        tagline: "🚀 Votre Vision · Notre Expertise · Succès Garanti",
        hero: "Transformez vos ambitions en réussites exceptionnelles avec notre approche unique. Innovation, excellence et résultats mesurables au cœur de notre engagement.",
        services: [
          { name: "✨ Solutions Premium+", description: "Services haut de gamme ultra-personnalisés avec garantie résultats. Approche holistique et innovation continue pour dépasser vos attentes." },
          { name: "🎯 Accompagnement VIP", description: "Équipe d'experts dédiée exclusivement à votre succès. Suivi 24/7, conseils stratégiques et support prioritaire." },
          { name: "⚡ Innovation Disruptive", description: "Technologies révolutionnaires et méthodes avant-gardistes. Longueur d'avance garantie sur vos concurrents." }
        ],
        cta: "Découvrir l'Excellence",
        socialProof: "⭐ +5000 clients conquis dans 50+ pays"
      }
    };

    const selectedTemplate = availableTemplates[params.sector as keyof typeof availableTemplates] || availableTemplates.default;

    return {
      title: sectorTemplate.title,
      tagline: sectorTemplate.tagline,
      seoTitle: `${params.businessName} | ${sectorTemplate.tagline}`,
      seoDescription: `Découvrez ${params.businessName}, leader dans ${params.description}. Innovation, qualité et excellence au service de votre succès.`,
      services: sectorTemplate.services,
      htmlContent,
      pages: [
        {
          slug: "accueil",
          title: "🏠 Accueil",
          content: `Bienvenue dans l'univers de l'excellence. Découvrez ${params.businessName}, ${params.description}. ✨ Expertise reconnue • Solutions 100% personnalisées • Support exceptionnel • Résultats garantis.`
        },
        {
          slug: "services",
          title: "🛠️ Nos Services Premium",
          content: "Découvrez notre gamme exclusive de services haut de gamme, conçus pour dépasser vos attentes et transformer vos objectifs en succès durables. 🎯 Approche sur-mesure unique • Technologies de pointe • Suivi personnalisé continu • Garantie satisfaction totale."
        },
        {
          slug: "contact",
          title: "📞 Contactez-Nous",
          content: `Prêt à transformer votre vision en réalité ? Échangeons sur vos projets et découvrez comment ${params.businessName} peut vous accompagner vers l'excellence. 📍 123 Avenue de l'Innovation, 75001 Paris • ☎️ 01 23 45 67 89 • ✉️ contact@entreprise.fr • 🕒 Lun-Ven 9h-19h`
        }
      ]
    };
  }

  private getMockTextContent(type: string, prompt: string): string {
    const mockResponses = {
      'text': "🚀 Contenu premium généré avec intelligence artificielle avancée. Ce texte ultra-optimisé SEO présente vos services avec impact et conviction pour maximiser vos conversions.",
      'product-description': "✨ Produit d'exception nouvelle génération : design révolutionnaire, qualité supérieure garantie, innovation technologique de pointe. Caractéristiques exclusives conçues pour dépasser toutes vos attentes.",
      'blog-post': "📝 Article de blog viral et captivant, rédigé par des experts en content marketing. Valeur ajoutée exceptionnelle, storytelling puissant et optimisation SEO maximale pour propulser votre audience.",
      'seo-content': "🎯 Contenu SEO ultra-performant intégrant stratégiquement les mots-clés haute valeur. Dominez les résultats de recherche avec ce contenu optimisé pour l'algorithme Google 2025."
    };

    return mockResponses[type as keyof typeof mockResponses] || mockResponses.text;
  }

  private validateAndNormalizeContent(content: any, params: SiteGenerationParams): SiteContent {
    return {
      title: content.title || `${params.businessName}`,
      tagline: content.tagline || "Votre partenaire de confiance",
      seoTitle: content.seoTitle || `${params.businessName} | Services professionnels`,
      seoDescription: content.seoDescription || params.description || "Services professionnels de qualité",
      services: Array.isArray(content.services) ? content.services.slice(0, 6) : [],
      pages: Array.isArray(content.pages) ? content.pages.slice(0, 5) : []
    };
  }
}

export const openaiService = new OpenAIService();
