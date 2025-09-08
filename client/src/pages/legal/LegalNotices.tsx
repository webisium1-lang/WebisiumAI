import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function LegalNotices() {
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
          <h1 className="text-3xl font-bold mb-2">Mentions Légales</h1>
          <p className="text-muted-foreground">Dernière mise à jour : 8 septembre 2025</p>
        </div>

        <div className="space-y-6 max-w-4xl">
          <Card>
            <CardHeader>
              <CardTitle>1. Éditeur du site</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p><strong>Dénomination sociale :</strong> Webisium SAS</p>
              <p><strong>Forme juridique :</strong> Société par Actions Simplifiée</p>
              <p><strong>Capital social :</strong> 50 000 euros</p>
              <p><strong>Siège social :</strong> 123 Avenue de l'Innovation, 75001 Paris, France</p>
              <p><strong>RCS :</strong> Paris 123 456 789</p>
              <p><strong>SIRET :</strong> 123 456 789 00012</p>
              <p><strong>Code APE :</strong> 6201Z (Programmation informatique)</p>
              <p><strong>Numéro TVA intracommunautaire :</strong> FR12123456789</p>
              <p><strong>Téléphone :</strong> +33 1 23 45 67 89</p>
              <p><strong>Email :</strong> contact@webisium.io</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>2. Directeur de publication</CardTitle>
            </CardHeader>
            <CardContent>
              <p><strong>Directeur de publication :</strong> Jean Dupont</p>
              <p><strong>Qualité :</strong> Président de Webisium SAS</p>
              <p><strong>Contact :</strong> direction@webisium.io</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>3. Hébergement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p><strong>Hébergeur :</strong> Replit, Inc.</p>
              <p><strong>Adresse :</strong> 767 Bryant St, San Francisco, CA 94107, États-Unis</p>
              <p><strong>Site web :</strong> <a href="https://replit.com" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">https://replit.com</a></p>
              <p className="text-sm text-muted-foreground">
                L'hébergement est conforme aux standards de sécurité internationaux et respecte 
                les réglementations sur la protection des données.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>4. Propriété intellectuelle</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Le site web Webisium, sa structure, son contenu, sa charte graphique, ses logiciels, 
                et tous les éléments qui le composent sont la propriété exclusive de Webisium SAS.
              </p>
              <p>
                La marque "Webisium" ainsi que les logos associés sont des marques déposées 
                de Webisium SAS en France et dans l'Union européenne.
              </p>
              <p>
                Toute reproduction, représentation, modification, publication, adaptation de tout 
                ou partie des éléments du site est strictement interdite sans autorisation écrite préalable.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>5. Données personnelles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi 
                "Informatique et Libertés", vous disposez de droits sur vos données personnelles.
              </p>
              <p>
                <strong>Responsable de traitement :</strong> Webisium SAS
              </p>
              <p>
                <strong>Délégué à la protection des données :</strong> dpo@webisium.io
              </p>
              <p>
                Pour plus d'informations, consultez notre 
                <Link href="/legal/privacy" className="text-primary hover:underline"> Politique de Confidentialité</Link>.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>6. Cookies</CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                Le site utilise des cookies pour améliorer votre expérience utilisateur et analyser 
                la fréquentation. Vous pouvez gérer vos préférences via notre banner de consentement.
              </p>
              <p>
                Consultez notre 
                <Link href="/legal/cookies" className="text-primary hover:underline"> Politique de Cookies</Link> 
                pour plus de détails.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>7. Conditions d'utilisation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                L'utilisation de ce site implique l'acceptation pleine et entière des conditions générales d'utilisation.
              </p>
              <p>
                Ces conditions peuvent être modifiées ou complétées à tout moment. 
                Les utilisateurs sont invités à les consulter régulièrement.
              </p>
              <p>
                Pour les services payants, consultez nos 
                <Link href="/legal/terms" className="text-primary hover:underline"> Conditions Générales de Vente</Link>.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>8. Responsabilité</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Webisium SAS met tout en œuvre pour offrir aux utilisateurs des informations et/ou 
                outils disponibles et vérifiés, mais ne saurait être tenue responsable des erreurs, 
                d'une absence de disponibilité des informations et/ou de la présence de virus sur son site.
              </p>
              <p>
                Les informations fournies le sont à titre indicatif et ne sauraient dispenser 
                l'utilisateur d'une analyse complémentaire et personnalisée.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>9. Droit applicable et juridiction</CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                Les présentes mentions légales sont soumises au droit français. 
                En cas de litige, et après échec de toute tentative de recherche d'une solution amiable, 
                les tribunaux de Paris seront seuls compétents.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>10. Contact</CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                Pour toute question concernant ces mentions légales, vous pouvez nous contacter :
              </p>
              <div className="mt-4 space-y-1">
                <p><strong>Email :</strong> legal@webisium.io</p>
                <p><strong>Téléphone :</strong> +33 1 23 45 67 89</p>
                <p><strong>Courrier :</strong> Webisium SAS, 123 Avenue de l'Innovation, 75001 Paris, France</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}