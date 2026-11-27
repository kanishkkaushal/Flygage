import { Router, Request, Response } from "express";
import { db } from "../db/index.js";
import { listings, users, searchRequests } from "../db/schema.js";
import { eq, and, gte, lte, ne, sql, desc, asc } from "drizzle-orm";
import { requireAuth, validate } from "../middleware/auth.js";
import { searchSchema } from "../validation/schemas.js";

export const searchRouter = Router();

// POST /api/search  - search for matching LITE listings
searchRouter.post("/", requireAuth, validate(searchSchema), async (req: Request, res: Response) => {
  try {
    const userId = req.session!.userId!;
    const {
      airline, flightNumber, origin, destination, departureDate,
      requestedCapacityKg, maximumBudget, maxPricePerKg, minCapacity,
    } = req.body;

    // Save search
    await db.insert(searchRequests).values({
      userId,
      airline,
      flightNumber: flightNumber.toUpperCase(),
      origin,
      destination,
      departureDate,
      requestedCapacityKg: String(requestedCapacityKg),
      maximumBudget: maximumBudget ? String(maximumBudget) : null,
    });

    // Build conditions for exact flight match
    const conditions = [
      sql`LOWER(${listings.airline}) = LOWER(${airline})`,
      sql`LOWER(${listings.flightNumber}) = LOWER(${flightNumber.toUpperCase()})`,
      sql`LOWER(${listings.origin}) = LOWER(${origin})`,
      sql`LOWER(${listings.destination}) = LOWER(${destination})`,
      eq(listings.departureDate, departureDate),
      eq(listings.status, "active"),
      ne(listings.userId, userId), // Don't show user's own listings
      sql`(${listings.availableCapacityKg} - ${listings.bookedCapacityKg}) >= ${requestedCapacityKg}`,
    ];

    if (maxPricePerKg) {
      conditions.push(lte(listings.pricePerKg, String(maxPricePerKg)));
    }
    if (minCapacity) {
      conditions.push(sql`(${listings.availableCapacityKg} - ${listings.bookedCapacityKg}) >= ${minCapacity}`);
    }
    if (maximumBudget) {
      conditions.push(lte(sql`${listings.pricePerKg} * ${requestedCapacityKg}`, String(maximumBudget)));
    }

    const results = await db
      .select({
        listing: listings,
        liteUser: {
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
      .where(and(...conditions))
      .orderBy(
        asc(listings.pricePerKg),
        desc(sql`${listings.availableCapacityKg} - ${listings.bookedCapacityKg}`),
        desc(users.rating)
      );

    return res.json({
      results,
      searchParams: { airline, flightNumber: flightNumber.toUpperCase(), origin, destination, departureDate, requestedCapacityKg },
      totalFound: results.length,
    });
  } catch (err) {
    console.error("[Search Error]", err);
    return res.status(500).json({ error: "Search failed. Please try again." });
  }
});

// GET /api/search/saved  - saved searches for user
searchRouter.get("/saved", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.session!.userId!;
    const saved = await db.select().from(searchRequests)
      .where(and(eq(searchRequests.userId, userId), eq(searchRequests.isSaved, true)))
      .orderBy(desc(searchRequests.createdAt));
    return res.json({ searches: saved });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch saved searches" });
  }
});

// PATCH /api/search/:id/save  - toggle save a search
searchRouter.patch("/:id/save", requireAuth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.session!.userId!;
    const [existing] = await db.select().from(searchRequests)
      .where(and(eq(searchRequests.id, id), eq(searchRequests.userId, userId))).limit(1);
    if (!existing) return res.status(404).json({ error: "Search not found" });

    const [updated] = await db.update(searchRequests)
      .set({ isSaved: !existing.isSaved })
      .where(eq(searchRequests.id, id))
      .returning();
    return res.json({ search: updated });
  } catch (err) {
    return res.status(500).json({ error: "Failed to save search" });
  }
});
