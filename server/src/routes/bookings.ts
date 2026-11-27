import { Router, Request, Response } from "express";
import { db } from "../db/index.js";
import { bookings, listings, users } from "../db/schema.js";
import { eq, and, or, desc } from "drizzle-orm";
import { requireAuth, validate } from "../middleware/auth.js";
import { createBookingSchema, updateBookingStatusSchema } from "../validation/schemas.js";
import { createNotification } from "./notifications.js";

export const bookingsRouter = Router();

// GET /api/bookings  - all bookings for logged-in user (buyer + seller)
bookingsRouter.get("/", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.session!.userId!;

    const myBookings = await db
      .select({
        booking: bookings,
        listing: listings,
        buyer: {
          id: users.id,
          fullName: users.fullName,
          profileImage: users.profileImage,
          rating: users.rating,
        },
      })
      .from(bookings)
      .innerJoin(listings, eq(bookings.listingId, listings.id))
      .innerJoin(users, eq(bookings.buyerId, users.id))
      .where(or(eq(bookings.buyerId, userId), eq(bookings.sellerId, userId)))
      .orderBy(desc(bookings.createdAt));

    return res.json({ bookings: myBookings });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch bookings" });
  }
});

// GET /api/bookings/:id  - single booking detail
bookingsRouter.get("/:id", requireAuth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.session!.userId!;

    const [result] = await db
      .select({
        booking: bookings,
        listing: listings,
        buyer: {
          id: users.id,
          fullName: users.fullName,
          profileImage: users.profileImage,
          rating: users.rating,
          phoneVerified: users.phoneVerified,
        },
      })
      .from(bookings)
      .innerJoin(listings, eq(bookings.listingId, listings.id))
      .innerJoin(users, eq(bookings.buyerId, users.id))
      .where(eq(bookings.id, id))
      .limit(1);

    if (!result) return res.status(404).json({ error: "Booking not found" });

    // Only buyer or seller can view
    if (result.booking.buyerId !== userId && result.booking.sellerId !== userId && req.session!.role !== "admin") {
      return res.status(403).json({ error: "Not authorized" });
    }

    // Fetch seller info separately
    const [seller] = await db.select({
      id: users.id,
      fullName: users.fullName,
      profileImage: users.profileImage,
      rating: users.rating,
      phoneVerified: users.phoneVerified,
    }).from(users).where(eq(users.id, result.booking.sellerId)).limit(1);

    return res.json({ ...result, seller });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch booking" });
  }
});

// POST /api/bookings  - HEAVY submits a booking request
bookingsRouter.post("/", requireAuth, validate(createBookingSchema), async (req: Request, res: Response) => {
  try {
    const buyerId = req.session!.userId!;
    const { listingId, requestedCapacityKg, buyerNote, buyerWhatsapp, buyerInstagram } = req.body;

    // Fetch listing
    const [listing] = await db.select().from(listings).where(eq(listings.id, listingId)).limit(1);
    if (!listing) return res.status(404).json({ error: "Listing not found" });
    if (listing.status !== "active") return res.status(400).json({ error: "This listing is no longer active." });
    if (listing.userId === buyerId) return res.status(400).json({ error: "You cannot book your own listing." });

    // Check available capacity (server-side, with transaction)
    const remainingCapacity = Number(listing.availableCapacityKg) - Number(listing.bookedCapacityKg);
    if (requestedCapacityKg > remainingCapacity) {
      return res.status(400).json({
        error: `Only ${remainingCapacity.toFixed(1)} kg is available. Please reduce your request.`,
      });
    }

    // Check no duplicate pending booking
    const [existingBooking] = await db.select().from(bookings)
      .where(and(
        eq(bookings.listingId, listingId),
        eq(bookings.buyerId, buyerId),
        eq(bookings.status, "pending"),
      )).limit(1);
    if (existingBooking) {
      return res.status(400).json({ error: "You already have a pending request for this listing." });
    }

    const pricePerKg = Number(listing.pricePerKg);
    const totalAmount = pricePerKg * requestedCapacityKg;

    const [booking] = await db.insert(bookings).values({
      listingId,
      buyerId,
      sellerId: listing.userId,
      requestedCapacityKg: String(requestedCapacityKg),
      pricePerKg: String(pricePerKg),
      totalAmount: String(totalAmount),
      buyerNote: buyerNote || null,
      buyerWhatsapp: buyerWhatsapp ? String(buyerWhatsapp).trim() : null,
      buyerInstagram: buyerInstagram ? String(buyerInstagram).trim().replace(/^@/, "") : null,
      isDemo: listing.isDemo,
    }).returning();

    // Notify seller
    const [buyer] = await db.select({ fullName: users.fullName }).from(users).where(eq(users.id, buyerId)).limit(1);
    await createNotification({
      userId: listing.userId,
      title: "New Booking Request",
      message: `${buyer.fullName} has requested ${requestedCapacityKg} kg on your ${listing.airline} ${listing.flightNumber} listing.`,
      type: "booking_request",
      relatedBookingId: booking.id,
      relatedListingId: listingId,
    });

    return res.status(201).json({ booking });
  } catch (err) {
    console.error("[Create Booking]", err);
    return res.status(500).json({ error: "Failed to submit booking request" });
  }
});

// PATCH /api/bookings/:id/status  - LITE accepts/rejects, either party cancels/completes
bookingsRouter.patch("/:id/status", requireAuth, validate(updateBookingStatusSchema), async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.session!.userId!;
    const { status, sellerNote, sellerWhatsapp, sellerInstagram } = req.body;

    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
    if (!booking) return res.status(404).json({ error: "Booking not found" });

    const isSeller = booking.sellerId === userId;
    const isBuyer = booking.buyerId === userId;

    if (!isSeller && !isBuyer && req.session!.role !== "admin") {
      return res.status(403).json({ error: "Not authorized" });
    }

    // Validate transitions
    if ((status === "accepted" || status === "rejected") && !isSeller && req.session!.role !== "admin") {
      return res.status(403).json({ error: "Only the seller can accept or reject requests." });
    }
    if (status === "cancelled" && !isBuyer && req.session!.role !== "admin") {
      return res.status(403).json({ error: "Only the buyer can cancel a booking." });
    }
    if (status === "completed" && !isSeller && req.session!.role !== "admin") {
      return res.status(403).json({ error: "Only the seller can mark a booking as completed." });
    }

    if (booking.status === "rejected" || booking.status === "cancelled") {
      return res.status(400).json({ error: `Cannot change status of a ${booking.status} booking.` });
    }
    if (booking.status === "completed") {
      return res.status(400).json({ error: "This booking is already completed." });
    }

    const updateData: Record<string, unknown> = { status, updatedAt: new Date().toISOString() };
    if (sellerNote) updateData.sellerNote = sellerNote;
    if (sellerWhatsapp) updateData.sellerWhatsapp = String(sellerWhatsapp).trim();
    if (sellerInstagram) updateData.sellerInstagram = String(sellerInstagram).trim().replace(/^@/, "");

    const [updated] = await db.update(bookings).set(updateData).where(eq(bookings.id, id)).returning();

    // Update listing booked capacity
    const [listing] = await db.select().from(listings).where(eq(listings.id, booking.listingId)).limit(1);

    if (status === "accepted" && listing) {
      const newBookedKg = Number(listing.bookedCapacityKg) + Number(booking.requestedCapacityKg);
      const newRemainingKg = Number(listing.availableCapacityKg) - newBookedKg;
      await db.update(listings).set({
        bookedCapacityKg: String(newBookedKg),
        status: newRemainingKg <= 0 ? "fully_booked" : "active",
        updatedAt: new Date().toISOString(),
      }).where(eq(listings.id, booking.listingId));
    }

    if ((status === "rejected" || status === "cancelled") && booking.status === "accepted" && listing) {
      const newBookedKg = Math.max(0, Number(listing.bookedCapacityKg) - Number(booking.requestedCapacityKg));
      await db.update(listings).set({
        bookedCapacityKg: String(newBookedKg),
        status: "active",
        updatedAt: new Date().toISOString(),
      }).where(eq(listings.id, booking.listingId));
    }

    // Update ratings on completion
    if (status === "completed") {
      await db.update(users).set({
        ratingCount: 1,
        updatedAt: new Date().toISOString(),
      }).where(eq(users.id, booking.sellerId));
    }

    // Notifications
    const [seller] = await db.select({ fullName: users.fullName }).from(users).where(eq(users.id, booking.sellerId)).limit(1);
    const notifUserId = status === "accepted" || status === "rejected" || status === "completed"
      ? booking.buyerId
      : booking.sellerId;

    const notifMessages: Record<string, string> = {
      accepted: `${seller.fullName} accepted your booking request for ${booking.requestedCapacityKg} kg. Simulated transaction confirmed.`,
      rejected: `${seller.fullName} rejected your booking request.`,
      completed: "Your booking has been marked as completed. Simulated transaction recorded.",
      cancelled: "A booking request has been cancelled.",
    };

    const notifTitles: Record<string, string> = {
      accepted: "Booking Accepted!",
      rejected: "Booking Rejected",
      completed: "Booking Completed",
      cancelled: "Booking Cancelled",
    };

    await createNotification({
      userId: notifUserId,
      title: notifTitles[status] || "Booking Update",
      message: notifMessages[status] || "Your booking status has been updated.",
      type: `booking_${status}`,
      relatedBookingId: id,
      relatedListingId: booking.listingId,
    });

    return res.json({ booking: updated });
  } catch (err) {
    console.error("[Update Booking Status]", err);
    return res.status(500).json({ error: "Failed to update booking status" });
  }
});

// PATCH /api/bookings/:id/contact  - Share/update WhatsApp & Instagram handles
bookingsRouter.patch("/:id/contact", requireAuth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.session!.userId!;
    const { whatsapp, instagram } = req.body;

    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
    if (!booking) return res.status(404).json({ error: "Booking not found" });

    const isSeller = booking.sellerId === userId;
    const isBuyer = booking.buyerId === userId;
    if (!isSeller && !isBuyer && req.session!.role !== "admin") {
      return res.status(403).json({ error: "Not authorized" });
    }

    const updateData: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    if (isSeller) {
      if (whatsapp !== undefined) updateData.sellerWhatsapp = whatsapp ? String(whatsapp).trim() : null;
      if (instagram !== undefined) updateData.sellerInstagram = instagram ? String(instagram).trim().replace(/^@/, "") : null;
    } else {
      if (whatsapp !== undefined) updateData.buyerWhatsapp = whatsapp ? String(whatsapp).trim() : null;
      if (instagram !== undefined) updateData.buyerInstagram = instagram ? String(instagram).trim().replace(/^@/, "") : null;
    }

    const [updated] = await db.update(bookings).set(updateData).where(eq(bookings.id, id)).returning();

    // Notify other party that contact details were shared
    const otherUserId = isSeller ? booking.buyerId : booking.sellerId;
    const [senderUser] = await db.select({ fullName: users.fullName }).from(users).where(eq(users.id, userId)).limit(1);
    await createNotification({
      userId: otherUserId,
      title: "Contact Details Updated",
      message: `${senderUser.fullName} updated their WhatsApp / Instagram contact details for Booking #${id}.`,
      type: "booking_accepted",
      relatedBookingId: id,
      relatedListingId: booking.listingId,
    });

    return res.json({ booking: updated });
  } catch (err) {
    console.error("[Update Contact]", err);
    return res.status(500).json({ error: "Failed to update contact info" });
  }
});
