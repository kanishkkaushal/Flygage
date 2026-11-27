import {
  pgTable,
  serial,
  integer,
  text,
  boolean,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    fullName: text("full_name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    profileImage: text("profile_image"),
    phoneVerified: boolean("phone_verified").default(false).notNull(),
    role: text("role", { enum: ["lite", "heavy", "admin"] }).default("heavy").notNull(),
    rating: text("rating").default("0").notNull(),
    ratingCount: integer("rating_count").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    isDemo: boolean("is_demo").default(false).notNull(),
    createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
    updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  },
  (t) => ({
    emailIdx: uniqueIndex("users_email_idx").on(t.email),
  })
);

// ─── Listings ─────────────────────────────────────────────────────────────────
export const listings = pgTable(
  "listings",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    airline: text("airline").notNull(),
    flightNumber: text("flight_number").notNull(),
    origin: text("origin").notNull(),
    destination: text("destination").notNull(),
    departureDate: text("departure_date").notNull(),
    departureTime: text("departure_time").notNull(),
    arrivalTime: text("arrival_time"),
    totalAllowanceKg: text("total_allowance_kg").notNull(),
    plannedUsageKg: text("planned_usage_kg").notNull(),
    availableCapacityKg: text("available_capacity_kg").notNull(),
    bookedCapacityKg: text("booked_capacity_kg").default("0").notNull(),
    pricePerKg: text("price_per_kg").notNull(),
    baggageType: text("baggage_type", { enum: ["checked", "other"] }).default("checked").notNull(),
    description: text("description"),
    status: text("status", { enum: ["active", "paused", "expired", "deleted", "fully_booked"] }).default("active").notNull(),
    isDemo: boolean("is_demo").default(false).notNull(),
    createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
    updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
    expiresAt: text("expires_at"),
  },
  (t) => ({
    flightIdx: index("listings_flight_idx").on(
      t.airline,
      t.flightNumber,
      t.departureDate,
      t.origin,
      t.destination
    ),
    userIdx: index("listings_user_idx").on(t.userId),
    statusIdx: index("listings_status_idx").on(t.status),
  })
);

// ─── Search Requests ──────────────────────────────────────────────────────────
export const searchRequests = pgTable(
  "search_requests",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    airline: text("airline").notNull(),
    flightNumber: text("flight_number").notNull(),
    origin: text("origin").notNull(),
    destination: text("destination").notNull(),
    departureDate: text("departure_date").notNull(),
    requestedCapacityKg: text("requested_capacity_kg").notNull(),
    maximumBudget: text("maximum_budget"),
    isSaved: boolean("is_saved").default(false).notNull(),
    isDemo: boolean("is_demo").default(false).notNull(),
    createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  },
  (t) => ({
    userIdx: index("search_requests_user_idx").on(t.userId),
  })
);

// ─── Bookings ─────────────────────────────────────────────────────────────────
export const bookings = pgTable(
  "bookings",
  {
    id: serial("id").primaryKey(),
    listingId: integer("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    buyerId: integer("buyer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sellerId: integer("seller_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    requestedCapacityKg: text("requested_capacity_kg").notNull(),
    pricePerKg: text("price_per_kg").notNull(),
    totalAmount: text("total_amount").notNull(),
    status: text("status", { enum: ["pending", "accepted", "rejected", "completed", "cancelled"] }).default("pending").notNull(),
    buyerNote: text("buyer_note"),
    sellerNote: text("seller_note"),
    buyerWhatsapp: text("buyer_whatsapp"),
    buyerInstagram: text("buyer_instagram"),
    sellerWhatsapp: text("seller_whatsapp"),
    sellerInstagram: text("seller_instagram"),
    isDemo: boolean("is_demo").default(false).notNull(),
    createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
    updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  },
  (t) => ({
    listingIdx: index("bookings_listing_idx").on(t.listingId),
    buyerIdx: index("bookings_buyer_idx").on(t.buyerId),
    sellerIdx: index("bookings_seller_idx").on(t.sellerId),
  })
);

// ─── Notifications ────────────────────────────────────────────────────────────
export const notifications = pgTable(
  "notifications",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    message: text("message").notNull(),
    type: text("type").default("info").notNull(),
    isRead: boolean("is_read").default(false).notNull(),
    relatedBookingId: integer("related_booking_id").references(() => bookings.id),
    relatedListingId: integer("related_listing_id").references(() => listings.id),
    createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  },
  (t) => ({
    userIdx: index("notifications_user_idx").on(t.userId),
    isReadIdx: index("notifications_is_read_idx").on(t.isRead),
  })
);

// ─── Airline Policies ─────────────────────────────────────────────────────────
export const airlinePolicies = pgTable("airline_policies", {
  id: serial("id").primaryKey(),
  airline: text("airline").notNull(),
  policyStatus: text("policy_status", { enum: ["UNKNOWN", "SAME_PNR_ONLY", "SEPARATE_PNR_ALLOWED", "NOT_ALLOWED"] }).default("UNKNOWN").notNull(),
  samePnrSharingAllowed: boolean("same_pnr_sharing_allowed").default(false).notNull(),
  separatePnrSharingAllowed: boolean("separate_pnr_sharing_allowed").default(false).notNull(),
  conditions: text("conditions"),
  officialPolicyUrl: text("official_policy_url"),
  lastVerifiedAt: text("last_verified_at"),
  adminNotes: text("admin_notes"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// ─── Types ───────────────────────────────────────────────────────────────────
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Listing = typeof listings.$inferSelect;
export type NewListing = typeof listings.$inferInsert;
export type SearchRequest = typeof searchRequests.$inferSelect;
export type NewSearchRequest = typeof searchRequests.$inferInsert;
export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;
export type AirlinePolicy = typeof airlinePolicies.$inferSelect;
export type NewAirlinePolicy = typeof airlinePolicies.$inferInsert;
