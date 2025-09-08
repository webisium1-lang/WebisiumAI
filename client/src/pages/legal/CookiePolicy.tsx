import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function CookiePolicy() {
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
          <h1 className="text-3xl font-bold mb-2">Politique de Cookies</h1>
          <p className="text-muted-foreground">Dernière mise à jour : 8 septembre 2025</p>
        </div>

        <div className="space-y-6 max-w-4xl">
          <Card>
            <CardHeader>
              <CardTitle>Qu'est-ce qu'un cookie ?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Un cookie est un petit fichier texte stocké sur votre appareil lorsque vous visitez notre site web. 
                Les cookies nous permettent d'améliorer votre expérience utilisateur et le fonctionnement de notre plateforme.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Types de cookies utilisés</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Cookies strictement nécessaires</h3>
                <p className="text-sm text-muted-foreground">
                  Ces cookies sont indispensables au fonctionnement du site et ne peuvent pas être désactivés :
                </p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                  <li>Cookies de session pour maintenir votre connexion</li>
                  <li>Cookies de sécurité pour protéger contre les attaques CSRF</li>
                  <li>Cookies de préférences pour mémoriser vos choix linguistiques</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Cookies de performance</h3>
                <p className="text-sm text-muted-foreground">
                  Ces cookies nous aident à comprendre comment vous utilisez notre site :
                </p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                  <li>Mesure d'audience et statistiques de navigation</li>
                  <li>Analyse des performances et temps de chargement</li>
                  <li>Identification des pages les plus consultées</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Cookies de fonctionnalité</h3>
                <p className="text-sm text-muted-foreground">
                  Ces cookies améliorent votre expérience sur notre plateforme :
                </p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                  <li>Mémorisation de vos préférences d'interface</li>
                  <li>Sauvegarde de vos projets en cours</li>
                  <li>Personnalisation du contenu affiché</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Gestion de vos préférences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Vous pouvez à tout moment modifier vos préférences concernant les cookies :
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Via le banner de consentement qui apparaît lors de votre première visite</li>
                <li>En modifiant les paramètres de votre navigateur</li>
                <li>En nous contactant à l'adresse : <strong>contact@webisium.io</strong></li>
              </ul>
              <p className="text-sm text-muted-foreground">
                <strong>Attention :</strong> La désactivation de certains cookies peut affecter le bon fonctionnement du site.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Durée de conservation</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li><strong>Cookies de session :</strong> Supprimés à la fermeture de votre navigateur</li>
                <li><strong>Cookies persistants :</strong> Conservés jusqu'à 13 mois maximum</li>
                <li><strong>Cookies analytiques :</strong> Conservés 26 mois maximum</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contact</CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                Pour toute question concernant notre politique de cookies, contactez-nous :
              </p>
              <div className="mt-4 space-y-1 text-sm">
                <p><strong>Email :</strong> contact@webisium.io</p>
                <p><strong>Adresse :</strong> Webisium SAS, 123 Avenue de l'Innovation, 75001 Paris, France</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}