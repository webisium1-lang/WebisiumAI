import { useState, useRef, useCallback } from "react";
import { Upload, Image as ImageIcon, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface ImageOptimizerProps {
  onImageSelect: (url: string) => void;
  currentImage?: string;
  maxSizeMB?: number;
  acceptedFormats?: string[];
  className?: string;
}

export function ImageOptimizer({
  onImageSelect,
  currentImage,
  maxSizeMB = 5,
  acceptedFormats = ['image/jpeg', 'image/png', 'image/webp'],
  className
}: ImageOptimizerProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const compressImage = useCallback((file: File, quality: number = 0.8): Promise<string> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions (max 1920x1080 for web)
        const maxWidth = 1920;
        const maxHeight = 1080;
        let { width, height } = img;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width *= ratio;
          height *= ratio;
        }

        canvas.width = width;
        canvas.height = height;

        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        } else {
          reject(new Error('Unable to get canvas context'));
        }
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }, []);

  const handleFileSelect = useCallback(async (file: File) => {
    if (!acceptedFormats.includes(file.type)) {
      toast({
        title: "Format non supporté",
        description: `Formats acceptés: ${acceptedFormats.map(f => f.split('/')[1]).join(', ')}`,
        variant: "destructive",
      });
      return;
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      toast({
        title: "Fichier trop volumineux",
        description: `La taille maximale est de ${maxSizeMB}MB`,
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    try {
      // Compress the image
      const compressedDataUrl = await compressImage(file);
      onImageSelect(compressedDataUrl);
      
      toast({
        title: "Image optimisée",
        description: "Votre image a été compressée et optimisée pour le web.",
      });
    } catch (error) {
      console.error('Image compression failed:', error);
      toast({
        title: "Erreur d'optimisation",
        description: "Impossible d'optimiser l'image. Veuillez réessayer.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  }, [acceptedFormats, maxSizeMB, compressImage, onImageSelect, toast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  }, []);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleRemoveImage = useCallback(() => {
    onImageSelect('');
  }, [onImageSelect]);

  return (
    <div className={className}>
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedFormats.join(',')}
        onChange={handleFileInputChange}
        className="hidden"
        data-testid="image-file-input"
      />
      
      {currentImage ? (
        <Card className="relative">
          <CardContent className="p-4">
            <div className="relative group">
              <img
                src={currentImage}
                alt="Selected"
                className="w-full h-48 object-cover rounded-lg"
                data-testid="selected-image"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={handleUploadClick}
                    disabled={isUploading}
                    data-testid="change-image-button"
                  >
                    {isUploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    Changer
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={handleRemoveImage}
                    data-testid="remove-image-button"
                  >
                    <X className="w-4 h-4" />
                    Supprimer
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card
          className={`border-2 border-dashed transition-colors cursor-pointer ${
            dragActive 
              ? 'border-primary bg-primary/5' 
              : 'border-muted-foreground/25 hover:border-primary/50'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={handleUploadClick}
          data-testid="image-upload-area"
        >
          <CardContent className="p-8">
            <div className="flex flex-col items-center text-center space-y-4">
              {isUploading ? (
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
              ) : (
                <ImageIcon className="w-12 h-12 text-muted-foreground" />
              )}
              
              <div>
                <h3 className="font-medium">
                  {isUploading ? 'Optimisation en cours...' : 'Ajouter une image'}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Glissez-déposez ou cliquez pour sélectionner
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Formats: {acceptedFormats.map(f => f.split('/')[1].toUpperCase()).join(', ')} - Max {maxSizeMB}MB
                </p>
              </div>
              
              {!isUploading && (
                <Button variant="outline" size="sm">
                  <Upload className="w-4 h-4 mr-2" />
                  Parcourir les fichiers
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}