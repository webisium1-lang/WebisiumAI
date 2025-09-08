import { Request, Response, NextFunction } from "express";
import { storage } from "../storage";

export async function requireActiveSubscription(req: any, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.claims?.sub;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if user has an active subscription
    const hasActiveSubscription = 
      user.currentPlan !== "none" && 
      user.subscriptionStatus === "active";

    if (!hasActiveSubscription) {
      return res.status(403).json({ 
        message: "Active subscription required",
        code: "SUBSCRIPTION_REQUIRED",
        currentPlan: user.currentPlan,
        subscriptionStatus: user.subscriptionStatus
      });
    }

    next();
  } catch (error) {
    console.error("Subscription check error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}