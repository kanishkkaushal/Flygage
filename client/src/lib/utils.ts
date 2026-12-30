import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  try {
    const date = dateStr.includes("T") ? parseISO(dateStr) : parseISO(dateStr + "T00:00:00");
    return format(date, "dd MMM yyyy");
  } catch {
    return dateStr;
  }
}

export function formatDateTime(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "dd MMM yyyy, h:mm a");
  } catch {
    return dateStr;
  }
}

export function formatTime(timeStr: string): string {
  if (!timeStr) return "";
  const [hours, minutes] = timeStr.split(":");
  const h = parseInt(hours);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${minutes} ${ampm}`;
}

export function formatCurrency(amount: string | number): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatRating(rating: string | number): string {
  const num = typeof rating === "string" ? parseFloat(rating) : rating;
  if (!num) return "New";
  return num.toFixed(1);
}

export function getRemainingCapacity(
  availableKg: string,
  bookedKg: string
): number {
  return Math.max(0, parseFloat(availableKg) - parseFloat(bookedKg));
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Extracts a 3-letter IATA code from an airport label like "Mumbai (BOM) - ..."
 * or falls back to a clean uppercase 3-char abbreviation for plain city names.
 */
export function extractAirportCode(value: string): string {
  if (!value) return "---";
  const match = value.match(/\(([A-Z]{3})\)/);
  if (match) return match[1];
  const known: Record<string, string> = {
    mumbai: "BOM",
    delhi: "DEL",
    bangalore: "BLR",
    bengaluru: "BLR",
    hyderabad: "HYD",
    chennai: "MAA",
    kolkata: "CCU",
    pune: "PNQ",
    ahmedabad: "AMD",
    kochi: "COK",
    goa: "GOI",
  };
  const key = value.trim().toLowerCase();
  if (known[key]) return known[key];
  return value.trim().slice(0, 3).toUpperCase();
}

/**
 * Returns the short city name from a full airport label.
 */
export function extractCityName(value: string): string {
  if (!value) return "";
  return value.split("(")[0].split("-")[0].trim();
}

/**
 * Formats an airline flight number with a hyphen after the 2-char airline code
 * when digits are present (e.g. "6e345" or "6E 345" -> "6E-345", "AI101" -> "AI-101").
 */
export function formatFlightNumber(raw: string): string {
  const upper = raw.toUpperCase().replace(/[^A-Z0-9-]/g, "");
  const noHyphens = upper.replace(/-/g, "");
  const match = noHyphens.match(/^([A-Z0-9]{2})(\d[A-Z0-9]*)$/);
  if (match) {
    return `${match[1]}-${match[2]}`;
  }
  return noHyphens;
}

export const INDIAN_AIRPORTS = [
  // Major Metro & International Hubs
  "Delhi (DEL) - Indira Gandhi International Airport",
  "Mumbai (BOM) - Chhatrapati Shivaji Maharaj International Airport",
  "Navi Mumbai (NMI) - Navi Mumbai International Airport",
  "Bengaluru (BLR) - Kempegowda International Airport",
  "Hyderabad (HYD) - Rajiv Gandhi International Airport",
  "Chennai (MAA) - Chennai International Airport",
  "Kolkata (CCU) - Netaji Subhas Chandra Bose International Airport",
  "Ahmedabad (AMD) - Sardar Vallabhbhai Patel International Airport",
  "Pune (PNQ) - Pune Airport",
  "Kochi (COK) - Cochin International Airport",
  "Goa / Dabolim (GOI) - Dabolim Airport",
  "Goa / Mopa (GOX) - Manohar International Airport",

  // All Commercial & Regional Airports across India (A-Z by City)
  "Adampur / Jalandhar (AIP) - Adampur Airport",
  "Agartala (IXA) - Maharaja Bir Bikram Airport",
  "Agatti (AGX) - Agatti Island Airport",
  "Agra (AGR) - Agra Airport",
  "Aizawl (AJL) - Lengpui Airport",
  "Ajmer / Kishangarh (KQH) - Kishangarh Airport",
  "Aligarh (HRH) - Aligarh Airport",
  "Amritsar (ATQ) - Sri Guru Ram Dass Jee International Airport",
  "Aurangabad / Chhatrapati Sambhajinagar (IXU) - Aurangabad Airport",
  "Ayodhya (AYJ) - Maharishi Valmiki International Airport",
  "Azamgarh (AZH) - Azamgarh Airport",
  "Bagdogra / Siliguri (IXB) - Bagdogra International Airport",
  "Bareilly (BEK) - Bareilly Airport",
  "Bathinda (BUP) - Bathinda Airport",
  "Belagavi / Belgaum (IXG) - Belagavi Airport",
  "Bhopal (BHO) - Raja Bhoj Airport",
  "Bhubaneswar (BBI) - Biju Patnaik International Airport",
  "Bhuj (BHJ) - Bhuj Airport",
  "Bidar (IXX) - Bidar Airport",
  "Bikaner (BKB) - Nal Airport",
  "Bilaspur (PAB) - Bilasa Devi Kevat Airport",
  "Chandigarh (IXC) - Shaheed Bhagat Singh International Airport",
  "Chitrakoot (CKTD) - Chitrakoot Airport",
  "Coimbatore (CJB) - Coimbatore International Airport",
  "Cooch Behar (COH) - Cooch Behar Airport",
  "Darbhanga (DBR) - Darbhanga Airport",
  "Dehradun (DED) - Jolly Grant Airport",
  "Deoghar (DGH) - Deoghar Airport",
  "Dharamshala / Kangra (DHM) - Kangra Airport",
  "Dibrugarh (DIB) - Dibrugarh Airport",
  "Dimapur (DMU) - Dimapur Airport",
  "Diu (DIU) - Diu Airport",
  "Durgapur (RDP) - Kazi Nazrul Islam Airport",
  "Gaya (GAY) - Gaya Airport",
  "Ghaziabad / Hindon (HDO) - Hindon Airport",
  "Gondia (GDB) - Birsi Airport",
  "Gorakhpur (GOP) - Mahayogi Gorakhnath Airport",
  "Guwahati (GAU) - Lokpriya Gopinath Bordoloi International Airport",
  "Gwalior (GWL) - Rajmata Vijaya Raje Scindia Airport",
  "Hisar (HSS) - Maharaja Agrasen International Airport",
  "Hollongi / Itanagar (HGI) - Donyi Polo Airport",
  "Hubballi / Hubli (HBX) - Hubballi Airport",
  "Imphal (IMF) - Bir Tikendrajit International Airport",
  "Indore (IDR) - Devi Ahilya Bai Holkar Airport",
  "Jabalpur (JLR) - Jabalpur Airport",
  "Jagdalpur (JGB) - Maa Danteshwari Airport",
  "Jaipur (JAI) - Jaipur International Airport",
  "Jaisalmer (JSA) - Jaisalmer Airport",
  "Jalgaon (JLG) - Jalgaon Airport",
  "Jammu (IXJ) - Jammu Airport",
  "Jamnagar (JGA) - Jamnagar Airport",
  "Jamshedpur (IXW) - Sonari Airport",
  "Jeypore (PYB) - Jeypore Airport",
  "Jharsuguda (JRG) - Veer Surendra Sai Airport",
  "Jodhpur (JDH) - Jodhpur Airport",
  "Jorhat (JRH) - Jorhat Airport",
  "Kadapa (CDP) - Kadapa Airport",
  "Kalaburagi / Gulbarga (GBI) - Kalaburagi Airport",
  "Kandla (IXY) - Kandla Airport",
  "Kannur (CNN) - Kannur International Airport",
  "Kanpur (KNU) - Kanpur Airport",
  "Keshod (IXK) - Keshod Airport",
  "Khajuraho (HJR) - Khajuraho Airport",
  "Kolhapur (KLH) - Chhatrapati Rajaram Maharaj Airport",
  "Kozhikode / Calicut (CCJ) - Calicut International Airport",
  "Kullu / Bhuntar (KUU) - Kullu-Manali Airport",
  "Kurnool (KJB) - Uyyalawada Narasimha Reddy Airport",
  "Kushinagar (KBK) - Kushinagar International Airport",
  "Leh (IXL) - Kushok Bakula Rimpochee Airport",
  "Lilabari / North Lakhimpur (IXI) - Lilabari Airport",
  "Lucknow (LKO) - Chaudhary Charan Singh International Airport",
  "Ludhiana (LUH) - Sahnewal Airport",
  "Madurai (IXM) - Madurai Airport",
  "Mangaluru / Mangalore (IXE) - Mangaluru International Airport",
  "Moradabad (MZS) - Moradabad Airport",
  "Mysuru / Mysore (MYQ) - Mysore Airport",
  "Nagpur (NAG) - Dr. Babasaheb Ambedkar International Airport",
  "Nanded (NDC) - Shri Guru Gobind Singh Ji Airport",
  "Nashik (ISK) - Nashik Airport",
  "Pakyong / Gangtok (PYG) - Pakyong Airport",
  "Pantnagar (PGH) - Pantnagar Airport",
  "Pasighat (IXT) - Pasighat Airport",
  "Pathankot (IXP) - Pathankot Airport",
  "Patna (PAT) - Jay Prakash Narayan Airport",
  "Porbandar (PBD) - Porbandar Airport",
  "Port Blair / Sri Vijaya Puram (IXZ) - Veer Savarkar International Airport",
  "Prayagraj / Allahabad (IXD) - Prayagraj Airport",
  "Puducherry (PNY) - Puducherry Airport",
  "Raipur (RPR) - Swami Vivekananda Airport",
  "Rajahmundry (RJA) - Rajahmundry Airport",
  "Rajkot (HSR) - Rajkot International Airport (Hirasar)",
  "Ranchi (IXR) - Birsa Munda Airport",
  "Rourkela (RRK) - Rourkela Airport",
  "Rupsi (RUP) - Rupsi Airport",
  "Salem (SXV) - Salem Airport",
  "Shillong (SHL) - Shillong Airport",
  "Shimla (SLV) - Shimla Airport",
  "Shirdi (SAG) - Shirdi Airport",
  "Shivamogga (RQY) - Kuvempu Airport",
  "Shravasti (VSV) - Shravasti Airport",
  "Silchar (IXS) - Silchar Airport",
  "Sindhudurg (SDW) - Sindhudurg Airport",
  "Srinagar (SXR) - Sheikh ul-Alam International Airport",
  "Surat (STV) - Surat International Airport",
  "Tezpur (TEZ) - Tezpur Airport",
  "Tezu (TEI) - Tezu Airport",
  "Thiruvananthapuram (TRV) - Thiruvananthapuram International Airport",
  "Thoothukudi / Tuticorin (TCR) - Tuticorin Airport",
  "Tiruchirappalli / Trichy (TRZ) - Tiruchirappalli International Airport",
  "Tirupati (TIR) - Tirupati Airport",
  "Udaipur (UDR) - Maharana Pratap Airport",
  "Utkela (UKE) - Utkela Airport",
  "Vadodara (BDQ) - Vadodara Airport",
  "Varanasi (VNS) - Lal Bahadur Shastri International Airport",
  "Vijayawada (VGA) - Vijayawada International Airport",
  "Visakhapatnam (VTZ) - Visakhapatnam International Airport",
  "Ziro (ZER) - Ziro Airport",
];

export const INDIAN_AIRLINES = [
  "IndiGo",
  "Air India",
  "Air India Express",
  "Akasa Air",
  "SpiceJet",
  "Alliance Air",
  "Star Air",
  "FlyBig",
  "IndiaOne Air",
  "Vistara",
  "Air Asia India",
  "Go First",
];
