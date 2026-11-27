import { Router, Request, Response } from "express";
import { db } from "../db/index.js";
import { users, listings, bookings, airlinePolicies } from "../db/schema.js";
import { eq, desc, count, sum, ne } from "drizzle-orm";
import { requireAdmin } from "../middleware/auth.js";
import { airlinePolicySchema } from "../validation/schemas.js";
import { validate } from "../middleware/auth.js";

export const adminRouter = Router();

// GET /api/admin/stats
adminRouter.get("/stats", requireAdmin, async (req: Request, res: Response) => {
  try {
    const [totalUsers] = await db.select({ count: count() }).from(users).where(ne(users.role, "admin"));
    const [liteUsers] = await db.select({ count: count() }).from(users).where(eq(users.role, "lite"));
    const [heavyUsers] = await db.select({ count: count() }).from(users).where(eq(users.role, "heavy"));
    const [activeListings] = await db.select({ count: count() }).from(listings).where(eq(listings.status, "active"));
    const [totalBookings] = await db.select({ count: count() }).from(bookings);
    const [totalValue] = await db.select({ sum: sum(bookings.totalAmount) }).from(bookings).where(eq(bookings.status, "completed"));

    return res.json({
      stats: {
        totalUsers: totalUsers.count,
        liteUsers: liteUsers.count,
        heavyUsers: heavyUsers.count,
        activeListings: activeListings.count,
        totalBookings: totalBookings.count,
        totalSimulatedValue: totalValue.sum || 0,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// GET /api/admin/users
adminRouter.get("/users", requireAdmin, async (req: Request, res: Response) => {
  try {
    const allUsers = await db.select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      role: users.role,
      rating: users.rating,
      ratingCount: users.ratingCount,
      phoneVerified: users.phoneVerified,
      isActive: users.isActive,
      isDemo: users.isDemo,
      createdAt: users.createdAt,
    }).from(users).orderBy(desc(users.createdAt));
    return res.json({ users: allUsers });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch users" });
  }
});

// PATCH /api/admin/users/:id/status
adminRouter.patch("/users/:id/status", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { isActive } = req.body;
    if (typeof isActive !== "boolean") return res.status(400).json({ error: "isActive must be boolean" });
    await db.update(users).set({ isActive, updatedAt: new Date().toISOString() }).where(eq(users.id, id));
    return res.json({ message: `User ${isActive ? "activated" : "suspended"} successfully.` });
  } catch (err) {
    return res.status(500).json({ error: "Failed to update user status" });
  }
});

// GET /api/admin/listings
adminRouter.get("/listings", requireAdmin, async (req: Request, res: Response) => {
  try {
    const allListings = await db
      .select({
        listing: listings,
        user: { id: users.id, fullName: users.fullName, email: users.email },
      })
      .from(listings)
      .innerJoin(users, eq(listings.userId, users.id))
      .orderBy(desc(listings.createdAt));
    return res.json({ listings: allListings });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch listings" });
  }
});

// PATCH /api/admin/listings/:id/status
adminRouter.patch("/listings/:id/status", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    if (!["active", "paused", "deleted"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    await db.update(listings).set({ status, updatedAt: new Date().toISOString() }).where(eq(listings.id, id));
    return res.json({ message: "Listing status updated." });
  } catch (err) {
    return res.status(500).json({ error: "Failed to update listing status" });
  }
});

// GET /api/admin/bookings
adminRouter.get("/bookings", requireAdmin, async (req: Request, res: Response) => {
  try {
    const allBookings = await db
      .select({
        booking: bookings,
        listing: listings,
        buyer: { id: users.id, fullName: users.fullName },
      })
      .from(bookings)
      .innerJoin(listings, eq(bookings.listingId, listings.id))
      .innerJoin(users, eq(bookings.buyerId, users.id))
      .orderBy(desc(bookings.createdAt));
    return res.json({ bookings: allBookings });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch bookings" });
  }
});

// GET /api/admin/policies
adminRouter.get("/policies", requireAdmin, async (req: Request, res: Response) => {
  try {
    const policies = await db.select().from(airlinePolicies).orderBy(airlinePolicies.airline);
    return res.json({ policies });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch policies" });
  }
});

// POST /api/admin/policies
adminRouter.post("/policies", requireAdmin, validate(airlinePolicySchema), async (req: Request, res: Response) => {
  try {
    const [policy] = await db.insert(airlinePolicies).values({
      ...req.body,
      lastVerifiedAt: new Date().toISOString(),
    }).returning();
    return res.status(201).json({ policy });
  } catch (err) {
    return res.status(500).json({ error: "Failed to create policy" });
  }
});

// PATCH /api/admin/policies/:id
adminRouter.patch("/policies/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const [policy] = await db.update(airlinePolicies)
      .set({ ...req.body, lastVerifiedAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
      .where(eq(airlinePolicies.id, id))
      .returning();
    return res.json({ policy });
  } catch (err) {
    return res.status(500).json({ error: "Failed to update policy" });
  }
});

// GET /api/admin/policies/public  (all users can read)
export const publicPoliciesRouter = Router();
publicPoliciesRouter.get("/", async (req: Request, res: Response) => {
  try {
    const policies = await db.select({
      id: airlinePolicies.id,
      airline: airlinePolicies.airline,
      policyStatus: airlinePolicies.policyStatus,
      samePnrSharingAllowed: airlinePolicies.samePnrSharingAllowed,
      separatePnrSharingAllowed: airlinePolicies.separatePnrSharingAllowed,
      conditions: airlinePolicies.conditions,
      officialPolicyUrl: airlinePolicies.officialPolicyUrl,
      lastVerifiedAt: airlinePolicies.lastVerifiedAt,
    }).from(airlinePolicies).orderBy(airlinePolicies.airline);
    return res.json({ policies });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch policies" });
  }
});
