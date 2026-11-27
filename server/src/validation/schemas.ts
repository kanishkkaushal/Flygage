import { z } from "zod";

// Auth
export const registerSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(100),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["lite", "heavy"]).default("heavy"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// Listing
export const createListingSchema = z.object({
  airline: z.string().min(1, "Airline is required").max(100),
  flightNumber: z.string().min(1, "Flight number is required").max(20),
  origin: z.string().min(1, "Departure airport is required").max(100),
  destination: z.string().min(1, "Destination airport is required").max(100),
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
  departureTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format (HH:MM)"),
  arrivalTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format").optional().nullable(),
  totalAllowanceKg: z.number().min(1).max(100),
  plannedUsageKg: z.number().min(0).max(100),
  baggageType: z.enum(["checked", "other"]).default("checked"),
  pricePerKg: z.number().min(1, "Price must be at least ₹1"),
  description: z.string().max(500).optional().nullable(),
});

export const updateListingSchema = createListingSchema.partial().extend({
  status: z.enum(["active", "paused"]).optional(),
});

// Search
export const searchSchema = z.object({
  airline: z.string().min(1).max(100),
  flightNumber: z.string().min(1).max(20),
  origin: z.string().min(1).max(100),
  destination: z.string().min(1).max(100),
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  requestedCapacityKg: z.number().min(0.5).max(50),
  maximumBudget: z.number().min(0).optional().nullable(),
  maxPricePerKg: z.number().min(0).optional().nullable(),
  minCapacity: z.number().min(0).optional().nullable(),
});

// Booking
export const createBookingSchema = z.object({
  listingId: z.number().int().positive(),
  requestedCapacityKg: z.number().min(0.5).max(50),
  buyerNote: z.string().max(500).optional().nullable(),
  buyerWhatsapp: z.string().max(30).optional().nullable(),
  buyerInstagram: z.string().max(60).optional().nullable(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(["accepted", "rejected", "completed", "cancelled"]),
  sellerNote: z.string().max(500).optional().nullable(),
  sellerWhatsapp: z.string().max(30).optional().nullable(),
  sellerInstagram: z.string().max(60).optional().nullable(),
});

// Role switch
export const switchRoleSchema = z.object({
  role: z.enum(["lite", "heavy"]),
});

// Admin
export const updateUserStatusSchema = z.object({
  isActive: z.boolean(),
});

export const updateListingStatusAdminSchema = z.object({
  status: z.enum(["active", "paused", "deleted"]),
});

export const airlinePolicySchema = z.object({
  airline: z.string().min(1).max(100),
  policyStatus: z.enum(["UNKNOWN", "SAME_PNR_ONLY", "SEPARATE_PNR_ALLOWED", "NOT_ALLOWED"]),
  samePnrSharingAllowed: z.boolean().default(false),
  separatePnrSharingAllowed: z.boolean().default(false),
  conditions: z.string().optional().nullable(),
  officialPolicyUrl: z.string().url().optional().nullable(),
  adminNotes: z.string().optional().nullable(),
});
