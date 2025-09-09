import PDFDocument from 'pdfkit';
import type { Invoice, User } from '@shared/schema';
import { storage } from '../storage';

class PDFService {
  async generateInvoicePDF(invoice: Invoice): Promise<Buffer> {
    return new Promise(async (resolve, reject) => {
      try {
        // Get user information for the invoice
        const user = await storage.getUser(invoice.userId);
        
        const doc = new PDFDocument({ margin: 50 });
        const buffers: Buffer[] = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
          const pdfData = Buffer.concat(buffers);
          resolve(pdfData);
        });

        // Company Header
        doc.fontSize(20).fillColor('#1e40af').text('WEBISIUM', 50, 50);
        doc.fontSize(10).fillColor('black').text('Plateforme SaaS de création de sites web', 50, 80);
        doc.text('123 Rue de l\'Innovation', 50, 95);
        doc.text('75001 Paris, France', 50, 110);
        doc.text('SIRET: 123 456 789 00010', 50, 125);
        doc.text('TVA: FR12345678901', 50, 140);

        // Invoice details box
        doc.rect(400, 50, 150, 100).stroke();
        doc.fontSize(12).text('FACTURE', 410, 60);
        doc.fontSize(10);
        doc.text(`N°: ${invoice.invoiceNumber}`, 410, 80);
        doc.text(`Date: ${invoice.invoiceDate?.toLocaleDateString('fr-FR') || new Date().toLocaleDateString('fr-FR')}`, 410, 95);
        doc.text(`Échéance: ${invoice.dueDate?.toLocaleDateString('fr-FR') || 'À réception'}`, 410, 110);
        
        const statusColor = invoice.status === 'paid' ? 'green' : invoice.status === 'failed' ? 'red' : 'orange';
        doc.fillColor(statusColor).text(`Statut: ${this.getStatusLabel(invoice.status)}`, 410, 125);
        doc.fillColor('black');

        // Horizontal line
        doc.moveTo(50, 180).lineTo(550, 180).stroke();

        // Client information
        doc.fontSize(14).text('Facturé à:', 50, 200);
        doc.fontSize(10);
        if (user) {
          const clientName = user.firstName && user.lastName 
            ? `${user.firstName} ${user.lastName}` 
            : user.email || 'Client Webisium';
          doc.text(clientName, 50, 225);
          if (user.email) {
            doc.text(user.email, 50, 240);
          }
        } else {
          doc.text('Client Webisium', 50, 225);
        }

        // Items table
        const tableTop = 280;
        
        // Table header
        doc.rect(50, tableTop, 500, 25).fillAndStroke('#f3f4f6', '#d1d5db');
        doc.fillColor('black').fontSize(11);
        doc.text('Description', 60, tableTop + 8);
        doc.text('Période', 250, tableTop + 8);
        doc.text('Prix unitaire', 350, tableTop + 8);
        doc.text('Total', 480, tableTop + 8);

        // Table content
        const itemY = tableTop + 35;
        doc.rect(50, itemY, 500, 30).stroke();
        doc.fontSize(10);
        
        const planName = this.getPlanLabel(invoice.subscriptionId);
        doc.text(`Abonnement Webisium ${planName}`, 60, itemY + 10);
        
        const currentDate = new Date();
        const nextMonth = new Date(currentDate);
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        doc.text(`${currentDate.toLocaleDateString('fr-FR')} - ${nextMonth.toLocaleDateString('fr-FR')}`, 250, itemY + 10);
        doc.text(`${invoice.amount} ${invoice.currency?.toUpperCase() || 'EUR'}`, 350, itemY + 10);
        doc.text(`${invoice.amount} ${invoice.currency?.toUpperCase() || 'EUR'}`, 480, itemY + 10);

        // Subtotal and total
        const subtotalY = itemY + 50;
        doc.text('Sous-total HT:', 350, subtotalY);
        const subtotalAmount = parseFloat(invoice.amount) / 1.2; // Remove 20% VAT
        doc.text(`${subtotalAmount.toFixed(2)} ${invoice.currency?.toUpperCase() || 'EUR'}`, 480, subtotalY);

        doc.text('TVA (20%):', 350, subtotalY + 15);
        const vatAmount = parseFloat(invoice.amount) - subtotalAmount;
        doc.text(`${vatAmount.toFixed(2)} ${invoice.currency?.toUpperCase() || 'EUR'}`, 480, subtotalY + 15);

        // Total line
        doc.moveTo(340, subtotalY + 35).lineTo(550, subtotalY + 35).stroke();
        doc.fontSize(12).fillColor('#1e40af');
        doc.text('TOTAL TTC:', 350, subtotalY + 40);
        doc.text(`${invoice.amount} ${invoice.currency?.toUpperCase() || 'EUR'}`, 480, subtotalY + 40);
        doc.fillColor('black');

        // Payment status
        if (invoice.paidAt) {
          doc.fontSize(11).fillColor('green');
          doc.text(`✓ Payé le ${invoice.paidAt.toLocaleDateString('fr-FR')}`, 50, subtotalY + 80);
          doc.fillColor('black');
        } else if (invoice.status === 'failed') {
          doc.fontSize(11).fillColor('red');
          doc.text('✗ Paiement échoué', 50, subtotalY + 80);
          doc.fillColor('black');
        }

        // Payment method info
        doc.fontSize(9).fillColor('#666666');
        doc.text('Mode de paiement: Carte bancaire via Stripe', 50, subtotalY + 120);
        doc.text('Prélèvement automatique mensuel', 50, subtotalY + 135);
        
        // Footer
        doc.fontSize(8).fillColor('#888888');
        const footerY = 720;
        doc.text('Merci de votre confiance !', 50, footerY);
        doc.text('Pour toute question concernant cette facture, contactez-nous à support@webisium.com', 50, footerY + 15);
        doc.text('Webisium SAS - Capital social: 10 000€ - RCS Paris 123 456 789', 50, footerY + 30);

        doc.end();
      } catch (error) {
        console.error('PDF generation error:', error);
        reject(error);
      }
    });
  }

  private getStatusLabel(status: string | null): string {
    switch (status) {
      case 'paid': return 'Payée';
      case 'draft': return 'Brouillon';
      case 'failed': return 'Échec de paiement';
      default: return 'En attente';
    }
  }

  private getPlanLabel(subscriptionId: string | null): string {
    if (!subscriptionId) return 'Plan Standard';
    
    // In a real implementation, you would fetch the subscription details from Stripe
    // For now, we'll extract from common patterns or default to plan names
    const sub = subscriptionId.toLowerCase();
    if (sub.includes('classic')) return 'Classic';
    if (sub.includes('medium')) return 'Medium';
    if (sub.includes('big')) return 'Big';
    
    return 'Plan Mensuel';
  }

  async generateSiteExportPDF(siteContent: any, siteName: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50 });
        const buffers: Buffer[] = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
          const pdfData = Buffer.concat(buffers);
          resolve(pdfData);
        });

        // Header
        doc.fontSize(20).fillColor('#1e40af').text('Export du site Web', 50, 50);
        doc.fontSize(16).fillColor('black').text(siteName || 'Mon Site Web', 50, 80);
        doc.fontSize(10).fillColor('#666666').text(`Généré le ${new Date().toLocaleDateString('fr-FR')} par Webisium`, 50, 105);

        // Horizontal line
        doc.moveTo(50, 130).lineTo(550, 130).stroke();

        let yPosition = 150;

        // Site information
        if (siteContent.tagline) {
          doc.fontSize(14).fillColor('black').text('Description:', 50, yPosition);
          doc.fontSize(11).text(siteContent.tagline, 50, yPosition + 20, {
            width: 500,
            align: 'left'
          });
          yPosition += 60;
        }

        // SEO Information
        if (siteContent.seoTitle || siteContent.seoDescription) {
          if (yPosition > 650) {
            doc.addPage();
            yPosition = 50;
          }

          doc.fontSize(14).fillColor('#1e40af').text('Informations SEO', 50, yPosition);
          yPosition += 30;

          if (siteContent.seoTitle) {
            doc.fontSize(11).fillColor('black').text('Titre SEO:', 50, yPosition);
            doc.fontSize(10).text(siteContent.seoTitle, 50, yPosition + 15, { width: 500 });
            yPosition += 40;
          }

          if (siteContent.seoDescription) {
            doc.fontSize(11).fillColor('black').text('Meta Description:', 50, yPosition);
            doc.fontSize(10).text(siteContent.seoDescription, 50, yPosition + 15, {
              width: 500,
              align: 'left'
            });
            yPosition += 60;
          }
        }

        // Site Content
        if (siteContent.blocks && siteContent.blocks.length > 0) {
          if (yPosition > 600) {
            doc.addPage();
            yPosition = 50;
          }

          doc.fontSize(14).fillColor('#1e40af').text('Contenu du site', 50, yPosition);
          yPosition += 30;

          siteContent.blocks.forEach((block: any, index: number) => {
            if (yPosition > 700) {
              doc.addPage();
              yPosition = 50;
            }

            doc.fontSize(11).fillColor('#333333').text(`${index + 1}. ${this.getBlockTypeLabel(block.type)}`, 50, yPosition);
            yPosition += 20;

            switch (block.type) {
              case 'text':
                doc.fontSize(10).fillColor('black').text(block.content.text || 'Texte vide', 70, yPosition, {
                  width: 460,
                  align: 'left'
                });
                yPosition += Math.max(30, Math.ceil((block.content.text || '').length / 80) * 15);
                break;
              
              case 'image':
                doc.fontSize(10).text(`Alt: ${block.content.alt || 'Aucune description'}`, 70, yPosition);
                doc.text(`URL: ${block.content.src || 'Aucune URL'}`, 70, yPosition + 12);
                yPosition += 35;
                break;
                
              case 'button':
                doc.fontSize(10).text(`Texte: ${block.content.text || 'Bouton'}`, 70, yPosition);
                doc.text(`Lien: ${block.content.link || 'Aucun lien'}`, 70, yPosition + 12);
                yPosition += 35;
                break;

              case 'gallery':
                const imageCount = block.content.images ? block.content.images.length : 0;
                doc.fontSize(10).text(`Nombre d'images: ${imageCount}`, 70, yPosition);
                yPosition += 25;
                break;

              case 'form':
                const fieldCount = block.content.fields ? block.content.fields.length : 0;
                doc.fontSize(10).text(`Nombre de champs: ${fieldCount}`, 70, yPosition);
                yPosition += 25;
                break;

              default:
                yPosition += 25;
            }

            yPosition += 10; // Space between blocks
          });
        }

        // Style information
        if (siteContent.styles) {
          if (yPosition > 650) {
            doc.addPage();
            yPosition = 50;
          }

          doc.fontSize(14).fillColor('#1e40af').text('Paramètres de style', 50, yPosition);
          yPosition += 30;

          doc.fontSize(10).fillColor('black');
          if (siteContent.styles.primaryColor) {
            doc.text(`Couleur principale: ${siteContent.styles.primaryColor}`, 50, yPosition);
            yPosition += 15;
          }
          if (siteContent.styles.secondaryColor) {
            doc.text(`Couleur secondaire: ${siteContent.styles.secondaryColor}`, 50, yPosition);
            yPosition += 15;
          }
          if (siteContent.styles.fontFamily) {
            doc.text(`Police: ${siteContent.styles.fontFamily}`, 50, yPosition);
            yPosition += 15;
          }
        }

        // Footer
        doc.fontSize(8).fillColor('#888888');
        const footerY = 750;
        doc.text('Document généré automatiquement par Webisium', 50, footerY);
        doc.text('https://webisium.com', 50, footerY + 15);

        doc.end();
      } catch (error) {
        console.error('Site export PDF generation error:', error);
        reject(error);
      }
    });
  }

  private getBlockTypeLabel(type: string): string {
    switch (type) {
      case 'text': return 'Bloc de texte';
      case 'image': return 'Image';
      case 'button': return 'Bouton';
      case 'gallery': return 'Galerie d\'images';
      case 'form': return 'Formulaire';
      default: return 'Élément inconnu';
    }
  }

  async generateOrderReceiptPDF(order: any, products: any[]): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50 });
        const buffers: Buffer[] = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
          const pdfData = Buffer.concat(buffers);
          resolve(pdfData);
        });

        // Header
        doc.fontSize(20).fillColor('#1e40af').text('REÇU DE COMMANDE', 50, 50);
        doc.fontSize(10).fillColor('black').text('Webisium E-commerce', 50, 80);
        
        // Order details
        doc.fontSize(12);
        doc.text(`Commande N°: ${order.id}`, 400, 50);
        doc.text(`Date: ${order.createdAt?.toLocaleDateString('fr-FR')}`, 400, 70);
        doc.text(`Statut: ${this.getOrderStatusLabel(order.status)}`, 400, 90);

        // Customer info
        doc.fontSize(14).text('Client:', 50, 130);
        doc.fontSize(10);
        doc.text(order.customerName || 'Client', 50, 155);
        doc.text(order.customerEmail, 50, 170);

        // Items table
        const tableTop = 210;
        doc.fontSize(11);
        doc.text('Produit', 50, tableTop);
        doc.text('Quantité', 300, tableTop);
        doc.text('Prix unitaire', 380, tableTop);
        doc.text('Total', 480, tableTop);

        doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

        let itemY = tableTop + 25;
        const items = order.items || [];
        
        items.forEach((item: any) => {
          doc.fontSize(10);
          doc.text(item.name || 'Produit', 50, itemY);
          doc.text(item.quantity?.toString() || '1', 300, itemY);
          doc.text(`${item.price || '0'} EUR`, 380, itemY);
          doc.text(`${(item.price * (item.quantity || 1)) || '0'} EUR`, 480, itemY);
          itemY += 20;
        });

        // Total
        const totalY = itemY + 20;
        doc.moveTo(350, totalY - 5).lineTo(550, totalY - 5).stroke();
        doc.fontSize(12);
        doc.text('TOTAL:', 400, totalY);
        doc.text(`${order.totalAmount} EUR`, 480, totalY);

        doc.end();
      } catch (error) {
        console.error('Order receipt PDF generation error:', error);
        reject(error);
      }
    });
  }

  private getOrderStatusLabel(status: string): string {
    switch (status) {
      case 'paid': return 'Payée';
      case 'pending': return 'En attente';
      case 'failed': return 'Échec';
      case 'refunded': return 'Remboursée';
      default: return 'Statut inconnu';
    }
  }
}

export const pdfService = new PDFService();
