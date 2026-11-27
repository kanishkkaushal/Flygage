import { config } from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import { db } from "./db/index.js";
import {
  users, listings, bookings, searchRequests, notifications, airlinePolicies,
} from "./db/schema.js";
import { eq } from "drizzle-orm";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.join(__dirname, "../../.env") });

async function seed() {
  console.log("🌱 Seeding database with DEMO DATA...\n");

  const nowIso = new Date().toISOString();

  // ── Cleanup Tables ────────────────────────────────────────────────────────
  console.log("🧹 Clearing old seed data...");
  await db.delete(notifications);
  await db.delete(bookings);
  await db.delete(searchRequests);
  await db.delete(listings);
  await db.delete(users);
  await db.delete(airlinePolicies);

  // ── Airline Policies ─────────────────────────────────────────────────────
  console.log("📋 Creating airline policies...");
  await db.insert(airlinePolicies).values([
    {
      airline: "IndiGo",
      policyStatus: "UNKNOWN",
      samePnrSharingAllowed: false,
      separatePnrSharingAllowed: false,
      conditions: "Policy not officially verified. This platform is for simulation only.",
      officialPolicyUrl: "https://www.goindigo.in/baggage.html",
      adminNotes: "Needs official verification. DEMO data only.",
      lastVerifiedAt: nowIso,
    },
    {
      airline: "Air India",
      policyStatus: "UNKNOWN",
      samePnrSharingAllowed: false,
      separatePnrSharingAllowed: false,
      conditions: "Policy not officially verified. This platform is for simulation only.",
      officialPolicyUrl: "https://www.airindia.in/baggage-allowance.htm",
      adminNotes: "Needs official verification. DEMO data only.",
      lastVerifiedAt: nowIso,
    },
    {
      airline: "Vistara",
      policyStatus: "UNKNOWN",
      samePnrSharingAllowed: false,
      separatePnrSharingAllowed: false,
      conditions: "Policy not officially verified. This platform is for simulation only.",
      officialPolicyUrl: "https://www.airvistara.com/in/en/travel-information/baggage",
      adminNotes: "Needs official verification. DEMO data only.",
      lastVerifiedAt: nowIso,
    },
    {
      airline: "SpiceJet",
      policyStatus: "UNKNOWN",
      samePnrSharingAllowed: false,
      separatePnrSharingAllowed: false,
      conditions: "Policy not officially verified. This platform is for simulation only.",
      officialPolicyUrl: "https://www.spicejet.com/baggage",
      adminNotes: "Needs official verification. DEMO data only.",
      lastVerifiedAt: nowIso,
    },
    {
      airline: "Akasa Air",
      policyStatus: "UNKNOWN",
      samePnrSharingAllowed: false,
      separatePnrSharingAllowed: false,
      conditions: "Policy not officially verified. This platform is for simulation only.",
      officialPolicyUrl: "https://www.akasaair.com/baggage-information",
      adminNotes: "Needs official verification. DEMO data only.",
      lastVerifiedAt: nowIso,
    },
  ]);
  console.log("   ✅ Airline policies created\n");

  // ── Users ─────────────────────────────────────────────────────────────────
  console.log("👤 Creating demo users...");

  const passwordHash = await bcrypt.hash("demo1234", 12);
  const adminHash = await bcrypt.hash("admin1234", 12);

  const [admin] = await db.insert(users).values({
    fullName: "Admin User",
    email: "admin@liteheavy.com",
    passwordHash: adminHash,
    role: "admin",
    rating: "5.00",
    ratingCount: 0,
    phoneVerified: true,
    isDemo: true,
  }).returning();

  const [lite1] = await db.insert(users).values({
    fullName: "Arjun Sharma",
    email: "arjun@demo.com",
    passwordHash,
    role: "lite",
    rating: "4.80",
    ratingCount: 12,
    phoneVerified: true,
    isDemo: true,
  }).returning();

  const [lite2] = await db.insert(users).values({
    fullName: "Priya Menon",
    email: "priya@demo.com",
    passwordHash,
    role: "lite",
    rating: "4.60",
    ratingCount: 8,
    phoneVerified: true,
    isDemo: true,
  }).returning();

  const [lite3] = await db.insert(users).values({
    fullName: "Rohit Kapoor",
    email: "rohit@demo.com",
    passwordHash,
    role: "lite",
    rating: "4.90",
    ratingCount: 25,
    phoneVerified: true,
    isDemo: true,
  }).returning();

  const [lite4] = await db.insert(users).values({
    fullName: "Sneha Patel",
    email: "sneha@demo.com",
    passwordHash,
    role: "lite",
    rating: "4.50",
    ratingCount: 5,
    phoneVerified: false,
    isDemo: true,
  }).returning();

  const [lite5] = await db.insert(users).values({
    fullName: "Vikram Nair",
    email: "vikram@demo.com",
    passwordHash,
    role: "lite",
    rating: "4.70",
    ratingCount: 15,
    phoneVerified: true,
    isDemo: true,
  }).returning();

  const [heavy1] = await db.insert(users).values({
    fullName: "Deepa Krishnan",
    email: "deepa@demo.com",
    passwordHash,
    role: "heavy",
    rating: "4.30",
    ratingCount: 3,
    phoneVerified: true,
    isDemo: true,
  }).returning();

  const [heavy2] = await db.insert(users).values({
    fullName: "Sanjay Gupta",
    email: "sanjay@demo.com",
    passwordHash,
    role: "heavy",
    rating: "4.10",
    ratingCount: 7,
    phoneVerified: true,
    isDemo: true,
  }).returning();

  const [heavy3] = await db.insert(users).values({
    fullName: "Meera Iyer",
    email: "meera@demo.com",
    passwordHash,
    role: "heavy",
    rating: "4.50",
    ratingCount: 10,
    phoneVerified: false,
    isDemo: true,
  }).returning();

  const [heavy4] = await db.insert(users).values({
    fullName: "Ankit Joshi",
    email: "ankit@demo.com",
    passwordHash,
    role: "heavy",
    rating: "3.90",
    ratingCount: 2,
    phoneVerified: true,
    isDemo: true,
  }).returning();

  const [heavy5] = await db.insert(users).values({
    fullName: "Kavya Reddy",
    email: "kavya@demo.com",
    passwordHash,
    role: "heavy",
    rating: "4.70",
    ratingCount: 18,
    phoneVerified: true,
    isDemo: true,
  }).returning();

  console.log("   ✅ 1 admin + 5 LITE + 5 HEAVY users created\n");

  // ── Listings ──────────────────────────────────────────────────────────────
  console.log("📦 Creating listings...");

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 3);
  const d1 = tomorrow.toISOString().split("T")[0];

  const d2 = new Date(tomorrow);
  d2.setDate(d2.getDate() + 2);
  const d2str = d2.toISOString().split("T")[0];

  const d3 = new Date(tomorrow);
  d3.setDate(d3.getDate() + 5);
  const d3str = d3.toISOString().split("T")[0];

  const d4 = new Date(tomorrow);
  d4.setDate(d4.getDate() + 7);
  const d4str = d4.toISOString().split("T")[0];

  const [l1] = await db.insert(listings).values({
    userId: lite1.id,
    airline: "IndiGo",
    flightNumber: "6E-345",
    origin: "Mumbai",
    destination: "Delhi",
    departureDate: d1,
    departureTime: "06:30",
    arrivalTime: "08:45",
    totalAllowanceKg: "15",
    plannedUsageKg: "3",
    availableCapacityKg: "12",
    pricePerKg: "120",
    baggageType: "checked",
    description: "Business trip, travelling very light. Happy to help!",
    status: "active",
    isDemo: true,
    expiresAt: `${d1}T06:30:00`,
  }).returning();

  const [l2] = await db.insert(listings).values({
    userId: lite2.id,
    airline: "IndiGo",
    flightNumber: "6E-345",
    origin: "Mumbai",
    destination: "Delhi",
    departureDate: d1,
    departureTime: "06:30",
    arrivalTime: "08:45",
    totalAllowanceKg: "20",
    plannedUsageKg: "8",
    availableCapacityKg: "12",
    pricePerKg: "100",
    baggageType: "checked",
    description: "Solo traveller, returning home with minimal luggage.",
    status: "active",
    isDemo: true,
    expiresAt: `${d1}T06:30:00`,
  }).returning();

  const [l3] = await db.insert(listings).values({
    userId: lite3.id,
    airline: "Air India",
    flightNumber: "AI-657",
    origin: "Mumbai",
    destination: "Bangalore",
    departureDate: d1,
    departureTime: "10:15",
    arrivalTime: "12:00",
    totalAllowanceKg: "25",
    plannedUsageKg: "5",
    availableCapacityKg: "20",
    pricePerKg: "90",
    baggageType: "checked",
    description: "Frequent flyer, almost no baggage this trip.",
    status: "active",
    isDemo: true,
    expiresAt: `${d1}T10:15:00`,
  }).returning();

  const [l4] = await db.insert(listings).values({
    userId: lite4.id,
    airline: "Vistara",
    flightNumber: "UK-855",
    origin: "Delhi",
    destination: "Bangalore",
    departureDate: d2str,
    departureTime: "14:30",
    arrivalTime: "17:00",
    totalAllowanceKg: "15",
    plannedUsageKg: "2",
    availableCapacityKg: "13",
    pricePerKg: "150",
    baggageType: "checked",
    description: "Weekend trip, packing very light.",
    status: "active",
    isDemo: true,
    expiresAt: `${d2str}T14:30:00`,
  }).returning();

  const [l5] = await db.insert(listings).values({
    userId: lite5.id,
    airline: "SpiceJet",
    flightNumber: "SG-158",
    origin: "Mumbai",
    destination: "Hyderabad",
    departureDate: d2str,
    departureTime: "08:00",
    arrivalTime: "09:30",
    totalAllowanceKg: "15",
    plannedUsageKg: "4",
    availableCapacityKg: "11",
    pricePerKg: "80",
    baggageType: "checked",
    description: "Quick office trip. Willing to help families with extra luggage.",
    status: "active",
    isDemo: true,
    expiresAt: `${d2str}T08:00:00`,
  }).returning();

  const [l6] = await db.insert(listings).values({
    userId: lite1.id,
    airline: "Akasa Air",
    flightNumber: "QP-1403",
    origin: "Bangalore",
    destination: "Chennai",
    departureDate: d3str,
    departureTime: "16:00",
    arrivalTime: "17:15",
    totalAllowanceKg: "15",
    plannedUsageKg: "3",
    availableCapacityKg: "12",
    pricePerKg: "70",
    baggageType: "checked",
    description: "Day trip, nearly empty bag.",
    status: "active",
    isDemo: true,
    expiresAt: `${d3str}T16:00:00`,
  }).returning();

  const [l7] = await db.insert(listings).values({
    userId: lite3.id,
    airline: "IndiGo",
    flightNumber: "6E-2001",
    origin: "Delhi",
    destination: "Mumbai",
    departureDate: d4str,
    departureTime: "19:45",
    arrivalTime: "22:00",
    totalAllowanceKg: "20",
    plannedUsageKg: "5",
    availableCapacityKg: "15",
    pricePerKg: "110",
    baggageType: "checked",
    description: "Evening flight, returning to Mumbai with minimal luggage.",
    status: "active",
    isDemo: true,
    expiresAt: `${d4str}T19:45:00`,
  }).returning();

  const [l8] = await db.insert(listings).values({
    userId: lite2.id,
    airline: "Air India",
    flightNumber: "AI-660",
    origin: "Bangalore",
    destination: "Mumbai",
    departureDate: d3str,
    departureTime: "11:30",
    arrivalTime: "13:15",
    totalAllowanceKg: "25",
    plannedUsageKg: "10",
    availableCapacityKg: "15",
    pricePerKg: "95",
    baggageType: "checked",
    description: "Corporate travel. Happy to help others save on baggage fees!",
    status: "active",
    isDemo: true,
    expiresAt: `${d3str}T11:30:00`,
  }).returning();

  console.log("   ✅ 8 listings created\n");

  // ── Search Requests ────────────────────────────────────────────────────────
  console.log("🔍 Creating search requests...");

  await db.insert(searchRequests).values([
    {
      userId: heavy1.id,
      airline: "IndiGo",
      flightNumber: "6E-345",
      origin: "Mumbai",
      destination: "Delhi",
      departureDate: d1,
      requestedCapacityKg: "10",
      maximumBudget: "1500",
      isSaved: true,
      isDemo: true,
    },
    {
      userId: heavy2.id,
      airline: "Air India",
      flightNumber: "AI-657",
      origin: "Mumbai",
      destination: "Bangalore",
      departureDate: d1,
      requestedCapacityKg: "8",
      maximumBudget: "1200",
      isSaved: false,
      isDemo: true,
    },
    {
      userId: heavy3.id,
      airline: "Vistara",
      flightNumber: "UK-855",
      origin: "Delhi",
      destination: "Bangalore",
      departureDate: d2str,
      requestedCapacityKg: "5",
      maximumBudget: "1000",
      isSaved: true,
      isDemo: true,
    },
    {
      userId: heavy4.id,
      airline: "SpiceJet",
      flightNumber: "SG-158",
      origin: "Mumbai",
      destination: "Hyderabad",
      departureDate: d2str,
      requestedCapacityKg: "7",
      maximumBudget: "700",
      isSaved: false,
      isDemo: true,
    },
    {
      userId: heavy5.id,
      airline: "Akasa Air",
      flightNumber: "QP-1403",
      origin: "Bangalore",
      destination: "Chennai",
      departureDate: d3str,
      requestedCapacityKg: "6",
      maximumBudget: "600",
      isSaved: true,
      isDemo: true,
    },
  ]);

  console.log("   ✅ 5 search requests created\n");

  // ── Bookings ──────────────────────────────────────────────────────────────
  console.log("📅 Creating bookings...");

  // Booking 1 - Pending
  const [b1] = await db.insert(bookings).values({
    listingId: l1.id,
    buyerId: heavy1.id,
    sellerId: lite1.id,
    requestedCapacityKg: "10",
    pricePerKg: "120",
    totalAmount: "1200",
    status: "pending",
    buyerNote: "Family of 3, returning from holiday. Really need the extra space!",
    buyerWhatsapp: "+91 98201 12345",
    buyerInstagram: "deepa_travels",
    isDemo: true,
  }).returning();

  // Booking 2 - Accepted
  const [b2] = await db.insert(bookings).values({
    listingId: l3.id,
    buyerId: heavy2.id,
    sellerId: lite3.id,
    requestedCapacityKg: "8",
    pricePerKg: "90",
    totalAmount: "720",
    status: "accepted",
    buyerNote: "Carrying gifts for relatives.",
    sellerNote: "Happy to help! See you at the airport.",
    buyerWhatsapp: "+91 98112 23456",
    buyerInstagram: "sanjay_v",
    sellerWhatsapp: "+91 98334 56789",
    sellerInstagram: "rohit_kapoor",
    isDemo: true,
  }).returning();

  await db.update(listings).set({
    bookedCapacityKg: "8",
    updatedAt: nowIso,
  }).where(eq(listings.id, l3.id));

  // Booking 3 - Completed
  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 7);
  const [pastListing] = await db.insert(listings).values({
    userId: lite4.id,
    airline: "IndiGo",
    flightNumber: "6E-500",
    origin: "Mumbai",
    destination: "Delhi",
    departureDate: pastDate.toISOString().split("T")[0],
    departureTime: "07:00",
    totalAllowanceKg: "15",
    plannedUsageKg: "3",
    availableCapacityKg: "12",
    pricePerKg: "100",
    status: "expired",
    isDemo: true,
    expiresAt: pastDate.toISOString(),
  }).returning();

  const [b3] = await db.insert(bookings).values({
    listingId: pastListing.id,
    buyerId: heavy3.id,
    sellerId: lite4.id,
    requestedCapacityKg: "5",
    pricePerKg: "100",
    totalAmount: "500",
    status: "completed",
    buyerNote: "Perfect experience!",
    sellerNote: "Great transaction.",
    isDemo: true,
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: pastDate.toISOString(),
  }).returning();

  // Booking 4 - Rejected
  const [b4] = await db.insert(bookings).values({
    listingId: l5.id,
    buyerId: heavy4.id,
    sellerId: lite5.id,
    requestedCapacityKg: "7",
    pricePerKg: "80",
    totalAmount: "560",
    status: "rejected",
    buyerNote: "Need the space for heavy equipment.",
    sellerNote: "Sorry, the amount requested is too close to what I might need.",
    isDemo: true,
  }).returning();

  // Booking 5 - Pending (another user)
  const [b5] = await db.insert(bookings).values({
    listingId: l2.id,
    buyerId: heavy5.id,
    sellerId: lite2.id,
    requestedCapacityKg: "5",
    pricePerKg: "100",
    totalAmount: "500",
    status: "pending",
    buyerNote: "Moving some extra shopping bags.",
    isDemo: true,
  }).returning();

  console.log("   ✅ 5 bookings created (1 pending, 1 accepted, 1 completed, 1 rejected, 1 pending)\n");

  // ── Notifications ──────────────────────────────────────────────────────────
  console.log("🔔 Creating notifications...");

  await db.insert(notifications).values([
    {
      userId: lite1.id,
      title: "New Booking Request",
      message: "Deepa Krishnan has requested 10 kg on your IndiGo 6E-345 listing.",
      type: "booking_request",
      isRead: false,
      relatedBookingId: b1.id,
      relatedListingId: l1.id,
    },
    {
      userId: heavy2.id,
      title: "Booking Accepted!",
      message: "Rohit Kapoor accepted your booking request for 8 kg. Simulated transaction confirmed.",
      type: "booking_accepted",
      isRead: false,
      relatedBookingId: b2.id,
      relatedListingId: l3.id,
    },
    {
      userId: heavy3.id,
      title: "Booking Completed",
      message: "Your booking has been marked as completed. Simulated transaction recorded.",
      type: "booking_completed",
      isRead: true,
      relatedBookingId: b3.id,
    },
    {
      userId: heavy4.id,
      title: "Booking Rejected",
      message: "Vikram Nair rejected your booking request.",
      type: "booking_rejected",
      isRead: true,
      relatedBookingId: b4.id,
      relatedListingId: l5.id,
    },
    {
      userId: lite2.id,
      title: "New Booking Request",
      message: "Kavya Reddy has requested 5 kg on your IndiGo 6E-345 listing.",
      type: "booking_request",
      isRead: false,
      relatedBookingId: b5.id,
      relatedListingId: l2.id,
    },
  ]);

  console.log("   ✅ 5 notifications created\n");

  console.log("═══════════════════════════════════════════════════════════");
  console.log("✅ DATABASE SEEDED SUCCESSFULLY");
  console.log("═══════════════════════════════════════════════════════════\n");
  console.log("📋 DEMO CREDENTIALS:");
  console.log("   Admin:   admin@liteheavy.com  / admin1234");
  console.log("   LITE:    arjun@demo.com        / demo1234");
  console.log("   LITE:    priya@demo.com        / demo1234");
  console.log("   LITE:    rohit@demo.com        / demo1234");
  console.log("   HEAVY:   deepa@demo.com        / demo1234");
  console.log("   HEAVY:   sanjay@demo.com       / demo1234");
  console.log("   HEAVY:   meera@demo.com        / demo1234");
  console.log("\n⚠️  All data is marked as DEMO — simulated transactions only.");
  console.log("═══════════════════════════════════════════════════════════\n");

  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
