import { useEffect, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

interface AutoSaveOptions {
  data: any;
  onSave: (data: any) => Promise<void>;
  delay?: number;
  enabled?: boolean;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export function useAutoSave({
  data,
  onSave,
  delay = 2000,
  enabled = true,
  onSuccess,
  onError,
}: AutoSaveOptions) {
  const { toast } = useToast();
  const timeoutRef = useRef<NodeJS.Timeout>();
  const lastSavedDataRef = useRef<string>();
  const isFirstRunRef = useRef(true);

  const triggerSave = useCallback(async () => {
    if (!enabled) return;

    try {
      await onSave(data);
      lastSavedDataRef.current = JSON.stringify(data);
      onSuccess?.();
    } catch (error) {
      console.error("Auto-save failed:", error);
      onError?.(error as Error);
      toast({
        title: "Sauvegarde automatique échouée",
        description: "Vos modifications n'ont pas pu être sauvegardées automatiquement.",
        variant: "destructive",
      });
    }
  }, [data, onSave, enabled, onSuccess, onError, toast]);

  useEffect(() => {
    if (!enabled) return;

    const currentDataString = JSON.stringify(data);
    
    // Skip auto-save on first run and if data hasn't changed
    if (isFirstRunRef.current || currentDataString === lastSavedDataRef.current) {
      isFirstRunRef.current = false;
      return;
    }

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout for auto-save
    timeoutRef.current = setTimeout(() => {
      triggerSave();
    }, delay);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [data, delay, enabled, triggerSave]);

  // Manual save function
  const saveNow = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    return triggerSave();
  }, [triggerSave]);

  return { saveNow };
}