import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Cookie, Settings, X } from "lucide-react";
import { Link } from "wouter";

export function CookieBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      // Delay showing banner to not interfere with page load
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const acceptAll = () => {
    localStorage.setItem('cookieConsent', JSON.stringify({
      necessary: true,
      analytics: true,
      marketing: true,
      functional: true,
      timestamp: Date.now()
    }));
    setIsVisible(false);
  };

  const acceptNecessary = () => {
    localStorage.setItem('cookieConsent', JSON.stringify({
      necessary: true,
      analytics: false,
      marketing: false,
      functional: false,
      timestamp: Date.now()
    }));
    setIsVisible(false);
  };

  const saveSettings = () => {
    // In a real implementation, you'd get these from form checkboxes
    localStorage.setItem('cookieConsent', JSON.stringify({
      necessary: true,
      analytics: true,
      marketing: false,
      functional: true,
      timestamp: Date.now()
    }));
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
      <Card className="max-w-4xl mx-auto border-2 border-primary/20 bg-background shadow-2xl">
        <div className="p-6">
          {!showSettings ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Cookie className="w-6 h-6 text-primary" />
                  <div>
                    <h3 className="font-semibold text-lg">Gestion des cookies</h3>
                    <p className="text-sm text-muted-foreground">
                      Nous utilisons des cookies pour améliorer votre expérience et analyser notre trafic.
                    </p>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setIsVisible(false)}
                  className="shrink-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <p className="text-sm">
                En continuant à utiliser notre site, vous acceptez l'utilisation de cookies conformément 
                à notre <Link href="/legal/cookies" className="text-primary hover:underline">politique de cookies</Link>. 
                Vous pouvez gérer vos préférences à tout moment.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <Button 
                  onClick={acceptAll}
                  className="flex-1 sm:flex-none"
                  data-testid="accept-all-cookies"
                >
                  Accepter tout
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowSettings(true)}
                  className="flex-1 sm:flex-none"
                  data-testid="customize-cookies"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Personnaliser
                </Button>
                <Button 
                  variant="secondary" 
                  onClick={acceptNecessary}
                  className="flex-1 sm:flex-none"
                  data-testid="necessary-only-cookies"
                >
                  Nécessaires seulement
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-lg">Préférences des cookies</h3>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowSettings(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Cookies nécessaires</h4>
                    <p className="text-sm text-muted-foreground">
                      Indispensables au fonctionnement du site
                    </p>
                  </div>
                  <div className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm">
                    Toujours actif
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Cookies analytiques</h4>
                    <p className="text-sm text-muted-foreground">
                      Nous aident à comprendre l'utilisation du site
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Cookies marketing</h4>
                    <p className="text-sm text-muted-foreground">
                      Personnalisation des publicités
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>

              <div className="flex gap-3">
                <Button onClick={saveSettings} className="flex-1" data-testid="save-cookie-preferences">
                  Sauvegarder mes préférences
                </Button>
                <Button variant="outline" onClick={() => setShowSettings(false)} className="flex-1">
                  Retour
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}