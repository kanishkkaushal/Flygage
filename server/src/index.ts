import express from "express";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import cors from "cors";
import helmet from "helmet";
import { config } from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "./db/index.js";
import { runMigrations } from "./migrate.js";
import { authRouter } from "./routes/auth.js";
import { listingsRouter } from "./routes/listings.js";
import { searchRouter } from "./routes/search.js";
import { bookingsRouter } from "./routes/bookings.js";
import { notificationsRouter } from "./routes/notifications.js";
import { adminRouter, publicPoliciesRouter } from "./routes/admin.js";
import { errorHandler } from "./middleware/error.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.join(__dirname, "../../.env") });

const app = express();
const PORT = parseInt(process.env.PORT || "5000");

// Trust reverse proxy (Render / Caddy / Nginx) for secure cookies & rate limiting
app.set("trust proxy", 1);

// Security
app.use(helmet({ contentSecurityPolicy: false }));

// CORS
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

// Body parsing
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// Sessions (stored in PostgreSQL)
const PgSession = connectPgSimple(session);
app.use(session({
  store: new PgSession({
    pool,
    createTableIfMissing: true,
  }),
  secret: process.env.SESSION_SECRET || "liteheavy_secret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: "auto",
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    sameSite: "lax",
  },
  name: "lh.sid",
}));

// Extend session type
declare module "express-session" {
  interface SessionData {
    userId: number;
    role: string;
  }
}

// Routes
app.use("/api/auth", authRouter);
app.use("/api/listings", listingsRouter);
app.use("/api/search", searchRouter);
app.use("/api/bookings", bookingsRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/admin", adminRouter);
app.use("/api/policies", publicPoliciesRouter);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString(), environment: process.env.NODE_ENV });
});

// Serve frontend in production
if (process.env.NODE_ENV === "production") {
  const clientBuildPath = path.join(__dirname, "../../client/dist");
  app.use(express.static(clientBuildPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(clientBuildPath, "index.html"));
  });
}

// Error handler
app.use(errorHandler);

async function initMigrationsWithRetry(retries = 3, delayMs = 3000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await runMigrations();
      return;
    } catch (err) {
      console.error(`⚠️ Migration attempt ${attempt}/${retries} failed:`, err);
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }
  console.error("❌ All migration attempts failed. Check DATABASE_URL / Neon status.");
}

// Bind port immediately so Render health checks pass even while Neon wakes up
app.listen(PORT, "0.0.0.0", () => {
  console.log(`\n🚀 Flygage Server running on http://localhost:${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`   Database: PostgreSQL\n`);
  initMigrationsWithRetry();
});

export default app;
