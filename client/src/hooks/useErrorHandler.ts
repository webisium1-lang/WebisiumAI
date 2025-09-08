import { useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface ErrorHandlerOptions {
  showToast?: boolean;
  redirectToLogin?: boolean;
  customMessage?: string;
}

export function useErrorHandler() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleError = useCallback((
    error: any, 
    options: ErrorHandlerOptions = {}
  ) => {
    const {
      showToast = true,
      redirectToLogin = false,
      customMessage
    } = options;

    // Log error for debugging
    console.error("Error handled:", error);

    // Check if it's an authentication error
    const isAuthError = error?.message?.includes('401') || 
                       error?.message?.includes('Unauthorized') ||
                       error?.message?.includes('403');

    if (isAuthError || redirectToLogin) {
      if (showToast) {
        toast({
          title: "Session expirée",
          description: "Vous allez être redirigé vers la page de connexion.",
          variant: "destructive",
        });
      }
      
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1500);
      return;
    }

    // Handle network errors
    const isNetworkError = error?.message?.includes('fetch') || 
                          error?.message?.includes('network') ||
                          !navigator.onLine;

    if (isNetworkError) {
      if (showToast) {
        toast({
          title: "Problème de connexion",
          description: "Vérifiez votre connexion internet et réessayez.",
          variant: "destructive",
        });
      }
      return;
    }

    // Handle validation errors
    const isValidationError = error?.message?.includes('400') ||
                             error?.message?.includes('validation');

    if (isValidationError) {
      if (showToast) {
        toast({
          title: "Données invalides",
          description: customMessage || "Veuillez vérifier les informations saisies.",
          variant: "destructive",
        });
      }
      return;
    }

    // Handle server errors
    const isServerError = error?.message?.includes('500') ||
                          error?.message?.includes('503') ||
                          error?.message?.includes('502');

    if (isServerError) {
      if (showToast) {
        toast({
          title: "Erreur serveur",
          description: "Un problème temporaire est survenu. Veuillez réessayer.",
          variant: "destructive",
        });
      }
      return;
    }

    // Default error handling
    if (showToast) {
      toast({
        title: "Erreur",
        description: customMessage || "Une erreur inattendue s'est produite.",
        variant: "destructive",
      });
    }
  }, [toast, setLocation]);

  const handleAsyncError = useCallback(async (
    asyncFn: () => Promise<any>,
    options: ErrorHandlerOptions = {}
  ) => {
    try {
      return await asyncFn();
    } catch (error) {
      handleError(error, options);
      throw error; // Re-throw to allow component-level handling if needed
    }
  }, [handleError]);

  return {
    handleError,
    handleAsyncError,
  };
}