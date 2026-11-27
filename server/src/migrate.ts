import { pool } from "./db/index.js";

export async function runMigrations() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      profile_image TEXT,
      phone_verified BOOLEAN DEFAULT FALSE NOT NULL,
      role TEXT DEFAULT 'heavy' NOT NULL,
      rating TEXT DEFAULT '0' NOT NULL,
      rating_count INTEGER DEFAULT 0 NOT NULL,
      is_active BOOLEAN DEFAULT TRUE NOT NULL,
      is_demo BOOLEAN DEFAULT FALSE NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
    );

    CREATE TABLE IF NOT EXISTS listings (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      airline TEXT NOT NULL,
      flight_number TEXT NOT NULL,
      origin TEXT NOT NULL,
      destination TEXT NOT NULL,
      departure_date TEXT NOT NULL,
      departure_time TEXT NOT NULL,
      arrival_time TEXT,
      total_allowance_kg TEXT NOT NULL,
      planned_usage_kg TEXT NOT NULL,
      available_capacity_kg TEXT NOT NULL,
      booked_capacity_kg TEXT DEFAULT '0' NOT NULL,
      price_per_kg TEXT NOT NULL,
      baggage_type TEXT DEFAULT 'checked' NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'active' NOT NULL,
      is_demo BOOLEAN DEFAULT FALSE NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
      expires_at TEXT
    );

    CREATE INDEX IF NOT EXISTS listings_flight_idx ON listings (airline, flight_number, departure_date, origin, destination);
    CREATE INDEX IF NOT EXISTS listings_user_idx ON listings (user_id);
    CREATE INDEX IF NOT EXISTS listings_status_idx ON listings (status);

    CREATE TABLE IF NOT EXISTS search_requests (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      airline TEXT NOT NULL,
      flight_number TEXT NOT NULL,
      origin TEXT NOT NULL,
      destination TEXT NOT NULL,
      departure_date TEXT NOT NULL,
      requested_capacity_kg TEXT NOT NULL,
      maximum_budget TEXT,
      is_saved BOOLEAN DEFAULT FALSE NOT NULL,
      is_demo BOOLEAN DEFAULT FALSE NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
    );

    CREATE INDEX IF NOT EXISTS search_requests_user_idx ON search_requests (user_id);

    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
      buyer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      seller_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      requested_capacity_kg TEXT NOT NULL,
      price_per_kg TEXT NOT NULL,
      total_amount TEXT NOT NULL,
      status TEXT DEFAULT 'pending' NOT NULL,
      buyer_note TEXT,
      seller_note TEXT,
      buyer_whatsapp TEXT,
      buyer_instagram TEXT,
      seller_whatsapp TEXT,
      seller_instagram TEXT,
      is_demo BOOLEAN DEFAULT FALSE NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
    );

    CREATE INDEX IF NOT EXISTS bookings_listing_idx ON bookings (listing_id);
    CREATE INDEX IF NOT EXISTS bookings_buyer_idx ON bookings (buyer_id);
    CREATE INDEX IF NOT EXISTS bookings_seller_idx ON bookings (seller_id);

    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'info' NOT NULL,
      is_read BOOLEAN DEFAULT FALSE NOT NULL,
      related_booking_id INTEGER REFERENCES bookings(id),
      related_listing_id INTEGER REFERENCES listings(id),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
    );

    CREATE INDEX IF NOT EXISTS notifications_user_idx ON notifications (user_id);
    CREATE INDEX IF NOT EXISTS notifications_is_read_idx ON notifications (is_read);

    CREATE TABLE IF NOT EXISTS airline_policies (
      id SERIAL PRIMARY KEY,
      airline TEXT NOT NULL,
      policy_status TEXT DEFAULT 'UNKNOWN' NOT NULL,
      same_pnr_sharing_allowed BOOLEAN DEFAULT FALSE NOT NULL,
      separate_pnr_sharing_allowed BOOLEAN DEFAULT FALSE NOT NULL,
      conditions TEXT,
      official_policy_url TEXT,
      last_verified_at TEXT,
      admin_notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
    );
  `);

  console.log("✅ PostgreSQL database schema initialized");
}

if (process.argv[1]?.endsWith("migrate.ts") || process.argv[1]?.endsWith("migrate.js")) {
  runMigrations()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Migration failed:", err);
      process.exit(1);
    });
}
