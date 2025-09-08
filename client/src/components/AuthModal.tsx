import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X } from "lucide-react";
import { SiGoogle } from "react-icons/si";

interface AuthModalProps {
  onClose: () => void;
}

export default function AuthModal({ onClose }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    firstName: '',
    email: '',
    password: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Redirect to Replit Auth
    window.location.href = "/api/login";
  };

  const handleGoogleAuth = () => {
    // Redirect to Replit Auth (which handles OAuth)
    window.location.href = "/api/login";
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle data-testid="auth-modal-title">
              {isLogin ? 'Se connecter' : 'S\'inscrire'}
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              data-testid="close-auth-modal"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <Label htmlFor="firstName">Prénom</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                  placeholder="Votre prénom"
                  data-testid="input-first-name"
                />
              </div>
            )}
            
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="votre@email.com"
                required
                data-testid="input-email"
              />
            </div>
            
            <div>
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                placeholder="••••••••"
                required
                data-testid="input-password"
              />
            </div>
            
            <Button
              type="submit"
              className="w-full"
              data-testid="submit-auth-form"
            >
              {isLogin ? 'Se connecter' : 'S\'inscrire'}
            </Button>
            
            <div className="text-center">
              <span className="text-muted-foreground text-sm">ou</span>
            </div>
            
            <Button
              type="button"
              variant="outline"
              onClick={handleGoogleAuth}
              className="w-full"
              data-testid="google-auth-button"
            >
              <SiGoogle className="w-4 h-4 mr-2" />
              Continuer avec Google
            </Button>
            
            <div className="text-center space-y-2">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-primary hover:underline text-sm"
                data-testid="toggle-auth-mode"
              >
                {isLogin ? 'Pas encore de compte ? S\'inscrire' : 'Déjà un compte ? Se connecter'}
              </button>
              
              {isLogin && (
                <div>
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-foreground text-sm"
                    data-testid="forgot-password"
                  >
                    Mot de passe oublié ?
                  </button>
                </div>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
