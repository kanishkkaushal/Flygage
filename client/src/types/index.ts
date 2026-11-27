// API types matching backend schema

export type UserRole = "lite" | "heavy" | "admin";
export type ListingStatus = "active" | "paused" | "expired" | "deleted" | "fully_booked";
export type BookingStatus = "pending" | "accepted" | "rejected" | "completed" | "cancelled";
export type PolicyStatus = "UNKNOWN" | "SAME_PNR_ONLY" | "SEPARATE_PNR_ALLOWED" | "NOT_ALLOWED";
export type BaggageType = "checked" | "other";

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  rating: string;
  ratingCount: number;
  phoneVerified: boolean;
  profileImage: string | null;
  isDemo?: boolean;
  createdAt: string;
}

export interface Listing {
  id: number;
  userId: number;
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string | null;
  totalAllowanceKg: string;
  plannedUsageKg: string;
  availableCapacityKg: string;
  bookedCapacityKg: string;
  pricePerKg: string;
  baggageType: BaggageType;
  description: string | null;
  status: ListingStatus;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  expiresAt: string | null;
}

export interface ListingWithUser {
  listing: Listing;
  liteUser: {
    id: number;
    fullName: string;
    profileImage: string | null;
    rating: string;
    ratingCount: number;
    phoneVerified: boolean;
    createdAt: string;
  };
}

export interface Booking {
  id: number;
  listingId: number;
  buyerId: number;
  sellerId: number;
  requestedCapacityKg: string;
  pricePerKg: string;
  totalAmount: string;
  status: BookingStatus;
  buyerNote: string | null;
  sellerNote: string | null;
  buyerWhatsapp?: string | null;
  buyerInstagram?: string | null;
  sellerWhatsapp?: string | null;
  sellerInstagram?: string | null;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BookingWithDetails {
  booking: Booking;
  listing: Listing;
  buyer: {
    id: number;
    fullName: string;
    profileImage: string | null;
    rating: string;
    phoneVerified: boolean;
  };
  seller?: {
    id: number;
    fullName: string;
    profileImage: string | null;
    rating: string;
    phoneVerified: boolean;
  };
}

export interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  relatedBookingId: number | null;
  relatedListingId: number | null;
  createdAt: string;
}

export interface AirlinePolicy {
  id: number;
  airline: string;
  policyStatus: PolicyStatus;
  samePnrSharingAllowed: boolean;
  separatePnrSharingAllowed: boolean;
  conditions: string | null;
  officialPolicyUrl: string | null;
  lastVerifiedAt: string | null;
  adminNotes?: string;
}

export interface SearchParams {
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureDate: string;
  requestedCapacityKg: number;
  maximumBudget?: number;
  maxPricePerKg?: number;
  minCapacity?: number;
}

export interface SearchResult {
  results: ListingWithUser[];
  searchParams: SearchParams;
  totalFound: number;
}

export interface DashboardStats {
  totalUsers: number;
  liteUsers: number;
  heavyUsers: number;
  activeListings: number;
  totalBookings: number;
  totalSimulatedValue: string | number;
}
