import type { User } from "@shared/schema";

// Liste des emails administrateurs (comptes illimités)
export const ADMIN_EMAILS = [
  "webisium1@gmail.com", // Votre email principal
  "admin@webisium.com"   // Email de sauvegarde
];

/**
 * Vérifie si un utilisateur est administrateur
 */
export function isAdmin(user: User | undefined): boolean {
  if (!user?.email) return false;
  
  // Vérification par email dans la liste des admins
  if (ADMIN_EMAILS.includes(user.email.toLowerCase())) {
    return true;
  }
  
  // Vérification par rôle dans la base de données
  if (user.role === 'admin' || user.role === 'super_admin') {
    return true;
  }
  
  // Vérification par flag isUnlimited
  if (user.isUnlimited === true) {
    return true;
  }
  
  return false;
}

/**
 * Vérifie si un utilisateur a un accès illimité
 */
export function hasUnlimitedAccess(user: User | undefined): boolean {
  if (!user) return false;
  
  // Les admins ont toujours un accès illimité
  if (isAdmin(user)) return true;
  
  // Vérification du flag isUnlimited
  if (user.isUnlimited === true) return true;
  
  // Plans premium ont plus de liberté
  if (user.currentPlan === 'big' || user.currentPlan === 'medium') {
    return true;
  }
  
  return false;
}

/**
 * Vérifie si un utilisateur peut utiliser les fonctionnalités IA
 */
export function canUseAI(user: User | undefined): boolean {
  if (!user) return false;
  
  // Les admins peuvent toujours utiliser l'IA
  if (isAdmin(user)) return true;
  
  // Accès illimité
  if (user.isUnlimited === true) return true;
  
  // Utilisateurs avec abonnement actif
  if (user.subscriptionStatus === 'active') return true;
  
  // Utilisateurs avec des usages gratuits restants
  if (user.freeUsagesLeft && user.freeUsagesLeft > 0) return true;
  
  return false;
}

/**
 * Vérifie si un utilisateur peut créer des sites illimités
 */
export function canCreateUnlimitedSites(user: User | undefined): boolean {
  if (!user) return false;
  
  // Les admins peuvent créer des sites illimités
  if (isAdmin(user)) return true;
  
  // Accès illimité explicite
  if (user.isUnlimited === true) return true;
  
  // Plan Big permet sites illimités
  if (user.currentPlan === 'big') return true;
  
  return false;
}

/**
 * Obtient les limites pour un utilisateur
 */
export function getUserLimits(user: User | undefined) {
  if (!user) {
    return {
      maxSites: 0,
      maxPages: 0,
      maxProducts: 0,
      aiGenerations: 0,
      hasUnlimitedAccess: false
    };
  }
  
  // Admins et comptes illimités
  if (isAdmin(user) || user.isUnlimited) {
    return {
      maxSites: Infinity,
      maxPages: Infinity,
      maxProducts: Infinity,
      aiGenerations: Infinity,
      hasUnlimitedAccess: true
    };
  }
  
  // Limites basées sur le plan
  switch (user.currentPlan) {
    case 'big':
      return {
        maxSites: Infinity,
        maxPages: Infinity,
        maxProducts: Infinity,
        aiGenerations: 1000,
        hasUnlimitedAccess: true
      };
    case 'medium':
      return {
        maxSites: 10,
        maxPages: 100,
        maxProducts: 500,
        aiGenerations: 200,
        hasUnlimitedAccess: false
      };
    case 'classic':
      return {
        maxSites: 3,
        maxPages: 25,
        maxProducts: 50,
        aiGenerations: 50,
        hasUnlimitedAccess: false
      };
    default:
      return {
        maxSites: 1,
        maxPages: 5,
        maxProducts: 5,
        aiGenerations: user.freeUsagesLeft || 0,
        hasUnlimitedAccess: false
      };
  }
}