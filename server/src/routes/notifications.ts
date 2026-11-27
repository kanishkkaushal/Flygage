import { Router, Request, Response } from "express";
import { db } from "../db/index.js";
import { notifications } from "../db/schema.js";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth.js";
import { NewNotification } from "../db/schema.js";

export const notificationsRouter = Router();

export async function createNotification(data: Omit<NewNotification, "id" | "isRead" | "createdAt">) {
  try {
    await db.insert(notifications).values({ ...data, isRead: false });
  } catch (err) {
    console.error("[Notification Error]", err);
  }
}

// GET /api/notifications
notificationsRouter.get("/", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.session!.userId!;
    const myNotifications = await db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(50);
    const unreadCount = myNotifications.filter((n) => !n.isRead).length;
    return res.json({ notifications: myNotifications, unreadCount });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

// PATCH /api/notifications/:id/read
notificationsRouter.patch("/:id/read", requireAuth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.session!.userId!;
    await db.update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
    return res.json({ message: "Marked as read" });
  } catch (err) {
    return res.status(500).json({ error: "Failed to update notification" });
  }
});

// PATCH /api/notifications/read-all
notificationsRouter.patch("/read-all", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.session!.userId!;
    await db.update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    return res.json({ message: "All notifications marked as read" });
  } catch (err) {
    return res.status(500).json({ error: "Failed to mark all as read" });
  }
});
