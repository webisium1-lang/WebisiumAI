import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour à l'accueil
            </Button>
          </Link>
          <h1 className="text-3xl font-bold mb-2">Conditions Générales de Vente</h1>
          <p className="text-muted-foreground">Dernière mise à jour : 8 septembre 2025</p>
        </div>

        <div className="space-y-6 max-w-4xl">
          <Card>
            <CardHeader>
              <CardTitle>1. Informations légales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p><strong>Webisium SAS</strong></p>
                <p>Société par Actions Simplifiée au capital de 50 000 €</p>
                <p>RCS Paris : 123 456 789</p>
                <p>SIRET : 123 456 789 00012</p>
                <p>TVA intracommunautaire : FR12123456789</p>
                <p>Siège social : 123 Avenue de l'Innovation, 75001 Paris, France</p>
                <p>Email : contact@webisium.io</p>
                <p>Téléphone : +33 1 23 45 67 89</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>2. Objet et champ d'application</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Les présentes conditions générales de vente (CGV) s'appliquent à tous les abonnements et services 
                proposés par Webisium sur sa plateforme de création de sites web avec intelligence artificielle.
              </p>
              <p>
                Webisium propose trois formules d'abonnement :
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Pack Classic :</strong> 12€ TTC/mois - Site vitrine avec IA basique</li>
                <li><strong>Pack Medium :</strong> 29€ TTC/mois - Sites illimités avec IA avancée et blog</li>
                <li><strong>Pack Big :</strong> 69€ TTC/mois - Solution complète avec e-commerce et IA PRO</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>3. Commandes et facturation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <h4 className="font-semibold">3.1 Processus de commande</h4>
              <p>
                La souscription s'effectue en ligne via notre plateforme sécurisée. 
                L'abonnement est confirmé après validation du paiement par notre prestataire Stripe.
              </p>
              
              <h4 className="font-semibold">3.2 Prix et TVA</h4>
              <p>
                Tous nos prix sont indiqués en euros toutes taxes comprises (TTC). 
                La TVA française au taux de 20% est incluse pour les clients français.
                Les clients européens bénéficient de l'auto-liquidation de la TVA selon leur pays.
              </p>
              
              <h4 className="font-semibold">3.3 Facturation</h4>
              <p>
                Les factures sont générées automatiquement et envoyées par email à chaque échéance mensuelle. 
                Le prélèvement s'effectue le même jour du mois que la souscription initiale.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>4. Droit de rétractation et remboursement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <h4 className="font-semibold">4.1 Droit de rétractation</h4>
              <p>
                Conformément à l'article L221-28 du Code de la consommation, vous disposez d'un délai de 14 jours 
                à compter de la souscription pour exercer votre droit de rétractation sans avoir à justifier de motif.
              </p>
              
              <h4 className="font-semibold">4.2 Modalités de remboursement</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>Remboursement intégral si rétractation dans les 14 jours</li>
                <li>Remboursement au prorata en cas de résiliation anticipée</li>
                <li>Délai de remboursement : 14 jours ouvrés maximum</li>
                <li>Mode de remboursement : même moyen de paiement que celui utilisé</li>
              </ul>

              <h4 className="font-semibold">4.3 Demande de remboursement</h4>
              <p>
                Pour demander un remboursement, contactez notre service client à : 
                <strong> refunds@webisium.io</strong> en précisant votre numéro de client et motif.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>5. Service Après-Vente (SAV)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <h4 className="font-semibold">5.1 Support technique</h4>
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Pack Classic :</strong> Support email sous 48h</li>
                <li><strong>Pack Medium :</strong> Support prioritaire sous 24h</li>
                <li><strong>Pack Big :</strong> Support chat en direct + téléphone</li>
              </ul>

              <h4 className="font-semibold">5.2 Garanties</h4>
              <p>
                Nous garantissons un taux de disponibilité de 99,9% pour nos services. 
                En cas de panne prolongée (plus de 4h), nous appliquons un avoir proportionnel sur votre abonnement.
              </p>

              <h4 className="font-semibold">5.3 Contact SAV</h4>
              <ul className="space-y-1">
                <li><strong>Email :</strong> support@webisium.io</li>
                <li><strong>Chat :</strong> Disponible depuis votre dashboard (Pack Big)</li>
                <li><strong>Téléphone :</strong> +33 1 23 45 67 89 (Pack Big uniquement)</li>
                <li><strong>Horaires :</strong> Lun-Ven 9h-18h CET</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>6. Résiliation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Vous pouvez résilier votre abonnement à tout moment depuis votre espace client. 
                La résiliation prend effet à la fin de la période de facturation en cours.
              </p>
              <p>
                Aucune pénalité n'est appliquée en cas de résiliation. Vos données sont conservées 30 jours 
                après résiliation pour permettre une éventuelle réactivation.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>7. Propriété intellectuelle</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Les contenus générés par notre IA pour vos sites vous appartiennent entièrement. 
                Webisium conserve uniquement un droit d'usage technique pour la fourniture du service.
              </p>
              <p>
                La plateforme Webisium et ses technologies restent la propriété exclusive de Webisium SAS.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>8. Litiges et droit applicable</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Les présentes CGV sont soumises au droit français. En cas de litige, une solution amiable 
                sera recherchée en priorité. À défaut, les tribunaux de Paris seront compétents.
              </p>
              <p>
                En cas de litige de consommation, vous pouvez recourir à la médiation : 
                <strong>mediateur-consommation@webisium.io</strong>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}