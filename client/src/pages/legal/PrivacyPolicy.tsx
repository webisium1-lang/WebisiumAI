import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function PrivacyPolicy() {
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
          <h1 className="text-3xl font-bold mb-2">Politique de Confidentialité</h1>
          <p className="text-muted-foreground">Dernière mise à jour : 8 septembre 2025</p>
        </div>

        <div className="space-y-6 max-w-4xl">
          <Card>
            <CardHeader>
              <CardTitle>1. Responsable de traitement</CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                <strong>Webisium SAS</strong> est responsable du traitement de vos données personnelles.
              </p>
              <div className="mt-4 space-y-1">
                <p>Siège social : 123 Avenue de l'Innovation, 75001 Paris, France</p>
                <p>Email : privacy@webisium.io</p>
                <p>Délégué à la protection des données : dpo@webisium.io</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>2. Données collectées</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <h4 className="font-semibold">2.1 Données d'inscription</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>Nom et prénom</li>
                <li>Adresse email</li>
                <li>Données de connexion Replit (si connexion via Replit)</li>
              </ul>

              <h4 className="font-semibold">2.2 Données de facturation</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>Informations de paiement (traitées par Stripe)</li>
                <li>Adresse de facturation</li>
                <li>Historique des transactions</li>
              </ul>

              <h4 className="font-semibold">2.3 Données d'usage</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>Sites créés et leur contenu</li>
                <li>Interactions avec l'IA</li>
                <li>Statistiques d'utilisation</li>
                <li>Logs de connexion</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>3. Finalités du traitement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2">
                <li><strong>Fourniture du service :</strong> Création et gestion de vos sites web</li>
                <li><strong>Gestion des abonnements :</strong> Facturation et support client</li>
                <li><strong>Amélioration du service :</strong> Analyse d'usage et développement</li>
                <li><strong>Communication :</strong> Notifications importantes et support technique</li>
                <li><strong>Conformité légale :</strong> Respect des obligations comptables et fiscales</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>4. Bases légales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2">
                <li><strong>Exécution du contrat :</strong> Fourniture des services Webisium</li>
                <li><strong>Intérêt légitime :</strong> Amélioration de nos services et sécurité</li>
                <li><strong>Consentement :</strong> Marketing et cookies non-essentiels</li>
                <li><strong>Obligation légale :</strong> Conservation des données comptables</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>5. Partage des données</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>Vos données peuvent être partagées avec :</p>
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Stripe :</strong> Traitement sécurisé des paiements</li>
                <li><strong>OpenAI :</strong> Génération de contenu par IA (données anonymisées)</li>
                <li><strong>Replit :</strong> Authentification et hébergement</li>
                <li><strong>Prestataires techniques :</strong> Maintenance et développement</li>
              </ul>
              <p className="text-sm text-muted-foreground mt-4">
                Tous nos partenaires sont liés par des accords de confidentialité stricts.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>6. Durée de conservation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2">
                <li><strong>Données de compte actif :</strong> Durée de l'abonnement + 3 ans</li>
                <li><strong>Données de facturation :</strong> 10 ans (obligation légale)</li>
                <li><strong>Logs techniques :</strong> 12 mois maximum</li>
                <li><strong>Données de support :</strong> 3 ans après résolution</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>7. Vos droits</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>Conformément au RGPD, vous disposez des droits suivants :</p>
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Droit d'accès :</strong> Consulter vos données personnelles</li>
                <li><strong>Droit de rectification :</strong> Corriger vos informations</li>
                <li><strong>Droit à l'effacement :</strong> Supprimer vos données</li>
                <li><strong>Droit de portabilité :</strong> Récupérer vos données</li>
                <li><strong>Droit d'opposition :</strong> Vous opposer à certains traitements</li>
                <li><strong>Droit de limitation :</strong> Restreindre l'usage de vos données</li>
              </ul>
              
              <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                <p className="font-semibold">Comment exercer vos droits :</p>
                <p className="text-sm">Contactez-nous à privacy@webisium.io avec une pièce d'identité. 
                Nous vous répondrons dans un délai de 30 jours maximum.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>8. Sécurité des données</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>Nous mettons en place des mesures techniques et organisationnelles appropriées :</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Chiffrement des données en transit et au repos</li>
                <li>Authentification forte et gestion des accès</li>
                <li>Sauvegardes régulières et sécurisées</li>
                <li>Formation du personnel à la protection des données</li>
                <li>Audits de sécurité réguliers</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>9. Transferts internationaux</CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                Certaines de vos données peuvent être transférées vers des pays tiers 
                (notamment vers les USA pour OpenAI et Stripe). Ces transferts sont encadrés 
                par des clauses contractuelles types ou des décisions d'adéquation de la Commission européenne.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>10. Contact et réclamations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>Pour toute question relative à cette politique :</p>
              <div className="space-y-1">
                <p><strong>Email :</strong> privacy@webisium.io</p>
                <p><strong>Courrier :</strong> Webisium SAS - DPO, 123 Avenue de l'Innovation, 75001 Paris</p>
              </div>
              <p className="text-sm text-muted-foreground">
                Vous avez également le droit de déposer une réclamation auprès de la CNIL 
                (Commission Nationale de l'Informatique et des Libertés) si vous estimez que vos droits ne sont pas respectés.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}