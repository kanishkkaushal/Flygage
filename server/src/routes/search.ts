import { Router, Request, Response } from "express";
import { db } from "../db/index.js";
import { listings, users, searchRequests } from "../db/schema.js";
import { eq, and, ne, sql, desc, asc } from "drizzle-orm";
import { requireAuth, validate } from "../middleware/auth.js";
import { searchSchema } from "../validation/schemas.js";

export const searchRouter = Router();

function normalizeFlightNumber(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const match = cleaned.match(/^([A-Z0-9]{2})(\d+[A-Z0-9]*)$/);
  return match ? `${match[1]}-${match[2]}` : raw.trim().toUpperCase();
}

function buildAirportCondition(col: typeof listings.origin | typeof listings.destination, value: string) {
  const trimmed = value.trim();
  const iataMatch = trimmed.match(/\(([A-Z]{3})\)/i);
  const cityPart = trimmed.split("(")[0].split("-")[0].trim();

  if (iataMatch) {
    const iata = iataMatch[1].toUpperCase();
    return sql`(LOWER(${col}) = LOWER(${trimmed}) OR UPPER(${col}) LIKE ${`%(${iata})%`} OR LOWER(${col}) = LOWER(${cityPart}))`;
  }
  return sql`(LOWER(${col}) = LOWER(${trimmed}) OR LOWER(${col}) LIKE LOWER(${`${cityPart} (%`}) OR LOWER(${col}) LIKE LOWER(${`${cityPart}/%`}))`;
}

// POST /api/search  - search for matching LITE listings
searchRouter.post("/", requireAuth, validate(searchSchema), async (req: Request, res: Response) => {
  try {
    const userId = req.session!.userId!;
    const {
      airline, flightNumber, origin, destination, departureDate,
      requestedCapacityKg, maximumBudget, maxPricePerKg, minCapacity,
    } = req.body;

    const formattedFlight = normalizeFlightNumber(flightNumber);
    const compactFlight = formattedFlight.replace(/[^A-Z0-9]/g, "");

    // Save search
    await db.insert(searchRequests).values({
      userId,
      airline,
      flightNumber: formattedFlight,
      origin,
      destination,
      departureDate,
      requestedCapacityKg: String(requestedCapacityKg),
      maximumBudget: maximumBudget ? String(maximumBudget) : null,
    });

    // Build conditions for exact flight match (with numeric casts for PostgreSQL TEXT columns)
    const conditions = [
      sql`LOWER(${listings.airline}) = LOWER(${airline})`,
      sql`REPLACE(REPLACE(UPPER(${listings.flightNumber}), '-', ''), ' ', '') = ${compactFlight}`,
      buildAirportCondition(listings.origin, origin),
      buildAirportCondition(listings.destination, destination),
      eq(listings.departureDate, departureDate),
      eq(listings.status, "active"),
      ne(listings.userId, userId), // Don't show user's own listings
      sql`(CAST(${listings.availableCapacityKg} AS NUMERIC) - CAST(${listings.bookedCapacityKg} AS NUMERIC)) >= ${requestedCapacityKg}`,
    ];

    if (maxPricePerKg) {
      conditions.push(sql`CAST(${listings.pricePerKg} AS NUMERIC) <= ${maxPricePerKg}`);
    }
    if (minCapacity) {
      conditions.push(sql`(CAST(${listings.availableCapacityKg} AS NUMERIC) - CAST(${listings.bookedCapacityKg} AS NUMERIC)) >= ${minCapacity}`);
    }
    if (maximumBudget) {
      conditions.push(sql`(CAST(${listings.pricePerKg} AS NUMERIC) * ${requestedCapacityKg}) <= ${maximumBudget}`);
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
        asc(sql`CAST(${listings.pricePerKg} AS NUMERIC)`),
        desc(sql`CAST(${listings.availableCapacityKg} AS NUMERIC) - CAST(${listings.bookedCapacityKg} AS NUMERIC)`),
        desc(users.rating)
      );

    return res.json({
      results,
      searchParams: { airline, flightNumber: formattedFlight, origin, destination, departureDate, requestedCapacityKg },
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
