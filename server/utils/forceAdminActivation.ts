import { storage } from "../storage";
import { ADMIN_EMAILS } from "./adminUtils";

/**
 * Force l'activation des privilèges admin pour un email spécifique
 * Utilisé comme solution de secours si l'authentification pose problème
 */
export async function forceAdminActivationByEmail(email: string): Promise<boolean> {
  try {
    console.log(`🔍 Tentative d'activation forcée pour: ${email}`);
    
    // Vérifier si c'est un email autorisé
    if (!ADMIN_EMAILS.includes(email.toLowerCase())) {
      console.log(`❌ Email ${email} non autorisé pour les privilèges admin`);
      return false;
    }

    // Rechercher l'utilisateur par email dans la base de données
    const { db } = await import("../db");
    const { users } = await import("@shared/schema");
    const { eq } = await import("drizzle-orm");
    
    const [existingUser] = await db.select().from(users).where(eq(users.email, email));
    
    if (!existingUser) {
      console.log(`❌ Aucun utilisateur trouvé avec l'email: ${email}`);
      return false;
    }

    // Forcer la mise à jour des privilèges
    const [updatedUser] = await db
      .update(users)
      .set({
        role: 'super_admin',
        isUnlimited: true,
        currentPlan: 'big',
        subscriptionStatus: 'active',
        freeUsagesLeft: 999999,
        updatedAt: new Date()
      })
      .where(eq(users.email, email))
      .returning();

    if (updatedUser) {
      console.log(`✅ Privilèges administrateur forcés pour: ${email}`);
      console.log(`🔓 Utilisateur ID: ${updatedUser.id}`);
      console.log(`👑 Rôle: ${updatedUser.role}`);
      console.log(`♾️ Illimité: ${updatedUser.isUnlimited}`);
      return true;
    }

    return false;
  } catch (error: any) {
    console.error(`❌ Erreur lors de l'activation forcée:`, error.message);
    return false;
  }
}

/**
 * Vérifie le statut admin d'un utilisateur par email
 */
export async function checkAdminStatusByEmail(email: string) {
  try {
    const { db } = await import("../db");
    const { users } = await import("@shared/schema");
    const { eq } = await import("drizzle-orm");
    
    const [user] = await db.select().from(users).where(eq(users.email, email));
    
    if (!user) {
      return { found: false, isAdmin: false, user: null };
    }

    const isAdmin = user.role === 'admin' || user.role === 'super_admin';
    
    return {
      found: true,
      isAdmin,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isUnlimited: user.isUnlimited,
        currentPlan: user.currentPlan,
        freeUsagesLeft: user.freeUsagesLeft
      }
    };
  } catch (error: any) {
    console.error(`❌ Erreur vérification statut admin:`, error.message);
    return { found: false, isAdmin: false, user: null, error: error.message };
  }
}