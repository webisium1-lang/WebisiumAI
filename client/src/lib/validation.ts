import { z } from "zod";

// Common validation schemas
export const emailSchema = z
  .string()
  .min(1, "L'email est requis")
  .email("Format d'email invalide");

export const nameSchema = z
  .string()
  .min(2, "Le nom doit contenir au moins 2 caractères")
  .max(50, "Le nom ne peut pas dépasser 50 caractères");

export const urlSchema = z
  .string()
  .url("URL invalide")
  .or(z.string().length(0));

export const phoneSchema = z
  .string()
  .regex(/^(?:\+33|0)[1-9](?:[0-9]{8})$/, "Numéro de téléphone français invalide")
  .or(z.string().length(0));

// Site content validation
export const siteContentSchema = z.object({
  title: z.string().min(1, "Le titre est requis").max(100, "Le titre ne peut pas dépasser 100 caractères"),
  tagline: z.string().max(200, "Le slogan ne peut pas dépasser 200 caractères"),
  seoTitle: z.string().min(1, "Le titre SEO est requis").max(60, "Le titre SEO ne doit pas dépasser 60 caractères"),
  seoDescription: z.string().min(1, "La description SEO est requise").max(160, "La description SEO ne doit pas dépasser 160 caractères"),
  blocks: z.array(z.object({
    id: z.string(),
    type: z.enum(['text', 'image', 'button', 'gallery', 'form']),
    content: z.any(),
    styles: z.any(),
  })),
  styles: z.object({
    primaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, "Couleur primaire invalide"),
    secondaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, "Couleur secondaire invalide"),
    fontFamily: z.string().min(1, "Police de caractères requise"),
  }),
});

// Product validation  
export const productSchema = z.object({
  name: z.string().min(1, "Le nom du produit est requis").max(100, "Le nom ne peut pas dépasser 100 caractères"),
  description: z.string().max(500, "La description ne peut pas dépasser 500 caractères"),
  price: z.number().min(0, "Le prix doit être positif").max(999999, "Prix trop élevé"),
  imageUrl: urlSchema.optional(),
  category: z.string().min(1, "La catégorie est requise"),
  stock: z.number().int().min(0, "Le stock doit être un nombre positif"),
  isActive: z.boolean(),
});

// Contact form validation
export const contactFormSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema.optional(),
  subject: z.string().min(1, "Le sujet est requis").max(100, "Le sujet ne peut pas dépasser 100 caractères"),
  message: z.string().min(10, "Le message doit contenir au moins 10 caractères").max(1000, "Le message ne peut pas dépasser 1000 caractères"),
});

// User profile validation
export const userProfileSchema = z.object({
  firstName: nameSchema.optional(),
  lastName: nameSchema.optional(),
  email: emailSchema,
  phone: phoneSchema.optional(),
});

// Business info validation
export const businessInfoSchema = z.object({
  businessName: z.string().min(1, "Le nom de l'entreprise est requis").max(100, "Le nom ne peut pas dépasser 100 caractères"),
  sector: z.string().min(1, "Le secteur est requis"),
  description: z.string().min(10, "La description doit contenir au moins 10 caractères").max(500, "La description ne peut pas dépasser 500 caractères"),
  website: urlSchema.optional(),
  address: z.string().max(200, "L'adresse ne peut pas dépasser 200 caractères").optional(),
});

// Helper functions for validation
export function validateField<T>(schema: z.ZodSchema<T>, value: any): {
  isValid: boolean;
  error?: string;
} {
  try {
    schema.parse(value);
    return { isValid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { isValid: false, error: error.errors[0]?.message };
    }
    return { isValid: false, error: "Validation échouée" };
  }
}

export function getFieldErrors<T>(schema: z.ZodSchema<T>, data: any): Record<string, string> {
  try {
    schema.parse(data);
    return {};
  } catch (error) {
    if (error instanceof z.ZodError) {
      const fieldErrors: Record<string, string> = {};
      error.errors.forEach((err) => {
        const path = err.path.join('.');
        fieldErrors[path] = err.message;
      });
      return fieldErrors;
    }
    return {};
  }
}