import { Router, Request, Response } from "express";
import { db } from "../db/index.js";
import { listings, users, bookings } from "../db/schema.js";
import { eq, and, desc, sql, ne } from "drizzle-orm";
import { requireAuth, validate } from "../middleware/auth.js";
import { createListingSchema, updateListingSchema } from "../validation/schemas.js";
import { createNotification } from "./notifications.js";

export const listingsRouter = Router();

// GET /api/listings/my  - LITE user's own listings
listingsRouter.get("/my", requireAuth, async (req: Request, res: Response) => {
  try {
    const myListings = await db.select().from(listings)
      .where(and(eq(listings.userId, req.session!.userId!), ne(listings.status, "deleted")))
      .orderBy(desc(listings.createdAt));
    return res.json({ listings: myListings });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch listings" });
  }
});

// GET /api/listings/:id  - single listing detail
listingsRouter.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid listing ID" });

    const result = await db
      .select({
        listing: listings,
        user: {
          id: users.id,
          fullName: users.fullName,
          profileImage: users.profileImage,
          rating: users.rating,
          ratingCount: users.ratingCount,
          phoneVerified: users.phoneVerified,
          createdAt: users.createdAt,
        },
      })
      .from(listings)
      .innerJoin(users, eq(listings.userId, users.id))
      .where(eq(listings.id, id))
      .limit(1);

    if (!result.length) return res.status(404).json({ error: "Listing not found" });
    const { listing, user } = result[0];
    if (listing.status === "deleted") return res.status(404).json({ error: "Listing not found" });
    return res.json({ listing, liteUser: user });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch listing" });
  }
});

// POST /api/listings  - create listing
listingsRouter.post("/", requireAuth, validate(createListingSchema), async (req: Request, res: Response) => {
  try {
    const userId = req.session!.userId!;
    const {
      airline, flightNumber, origin, destination, departureDate,
      departureTime, arrivalTime, totalAllowanceKg, plannedUsageKg,
      baggageType, pricePerKg, description,
    } = req.body;

    if (plannedUsageKg >= totalAllowanceKg) {
      return res.status(400).json({ error: "Planned usage must be less than total allowance." });
    }

    const availableCapacityKg = totalAllowanceKg - plannedUsageKg;

    // Set expiry to departure date/time
    const expiresAt = new Date(`${departureDate}T${departureTime}:00`).toISOString();

    const cleanedFlight = flightNumber.toUpperCase().replace(/[^A-Z0-9]/g, "");
    const flightMatch = cleanedFlight.match(/^([A-Z0-9]{2})(\d+[A-Z0-9]*)$/);
    const formattedFlightNumber = flightMatch ? `${flightMatch[1]}-${flightMatch[2]}` : flightNumber.trim().toUpperCase();

    const [listing] = await db.insert(listings).values({
      userId,
      airline,
      flightNumber: formattedFlightNumber,
      origin,
      destination,
      departureDate,
      departureTime,
      arrivalTime: arrivalTime || null,
      totalAllowanceKg: String(totalAllowanceKg),
      plannedUsageKg: String(plannedUsageKg),
      availableCapacityKg: String(availableCapacityKg),
      pricePerKg: String(pricePerKg),
      baggageType,
      description: description || null,
      expiresAt,
    }).returning();

    return res.status(201).json({ listing });
  } catch (err) {
    console.error("[Create Listing]", err);
    return res.status(500).json({ error: "Failed to create listing" });
  }
});

// PATCH /api/listings/:id  - update listing
listingsRouter.patch("/:id", requireAuth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.session!.userId!;
    const userRole = req.session!.role;

    const [existing] = await db.select().from(listings).where(eq(listings.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: "Listing not found" });

    if (existing.userId !== userId && userRole !== "admin") {
      return res.status(403).json({ error: "Not authorized to modify this listing" });
    }

    const updateData: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    const allowed = ["airline", "flightNumber", "origin", "destination", "departureDate",
      "departureTime", "arrivalTime", "totalAllowanceKg", "plannedUsageKg",
      "pricePerKg", "baggageType", "description", "status"];

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        if (key === "flightNumber") updateData[key] = String(req.body[key]).toUpperCase();
        else updateData[key] = req.body[key];
      }
    }

    // Recalculate available capacity if usage changed
    if (req.body.totalAllowanceKg !== undefined || req.body.plannedUsageKg !== undefined) {
      const total = Number(req.body.totalAllowanceKg ?? existing.totalAllowanceKg);
      const planned = Number(req.body.plannedUsageKg ?? existing.plannedUsageKg);
      if (planned >= total) {
        return res.status(400).json({ error: "Planned usage must be less than total allowance." });
      }
      updateData.availableCapacityKg = String(total - planned - Number(existing.bookedCapacityKg));
    }

    const [updated] = await db.update(listings).set(updateData).where(eq(listings.id, id)).returning();
    return res.json({ listing: updated });
  } catch (err) {
    return res.status(500).json({ error: "Failed to update listing" });
  }
});

// DELETE /api/listings/:id  - soft delete
listingsRouter.delete("/:id", requireAuth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.session!.userId!;
    const userRole = req.session!.role;

    const [existing] = await db.select().from(listings).where(eq(listings.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: "Listing not found" });
    if (existing.userId !== userId && userRole !== "admin") {
      return res.status(403).json({ error: "Not authorized" });
    }

    // Check no active bookings
    const activeBookings = await db.select().from(bookings)
      .where(and(eq(bookings.listingId, id), eq(bookings.status, "pending")))
      .limit(1);
    if (activeBookings.length > 0) {
      return res.status(400).json({ error: "Cannot delete listing with pending booking requests." });
    }

    await db.update(listings).set({ status: "deleted", updatedAt: new Date().toISOString() }).where(eq(listings.id, id));
    return res.json({ message: "Listing deleted successfully." });
  } catch (err) {
    return res.status(500).json({ error: "Failed to delete listing" });
  }
});

// GET /api/listings/:id/bookings  - bookings for a listing (seller view)
listingsRouter.get("/:id/bookings", requireAuth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.session!.userId!;

    const [existing] = await db.select().from(listings).where(eq(listings.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: "Listing not found" });
    if (existing.userId !== userId && req.session!.role !== "admin") {
      return res.status(403).json({ error: "Not authorized" });
    }

    const listingBookings = await db
      .select({
        booking: bookings,
        buyer: {
          id: users.id,
          fullName: users.fullName,
          profileImage: users.profileImage,
          rating: users.rating,
          phoneVerified: users.phoneVerified,
        },
      })
      .from(bookings)
      .innerJoin(users, eq(bookings.buyerId, users.id))
      .where(eq(bookings.listingId, id))
      .orderBy(desc(bookings.createdAt));

    return res.json({ bookings: listingBookings });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch booking requests" });
  }
});
