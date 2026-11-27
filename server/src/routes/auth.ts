import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { validate } from "../middleware/auth.js";
import { registerSchema, loginSchema } from "../validation/schemas.js";
import rateLimit from "express-rate-limit";

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: "Too many attempts, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

// POST /api/auth/register
authRouter.post("/register", authLimiter, validate(registerSchema), async (req: Request, res: Response) => {
  try {
    const { fullName, email, password, role } = req.body;

    const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
    if (existing.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [user] = await db.insert(users).values({
      fullName,
      email: email.toLowerCase(),
      passwordHash,
      role,
    }).returning({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      role: users.role,
      rating: users.rating,
      ratingCount: users.ratingCount,
      phoneVerified: users.phoneVerified,
      profileImage: users.profileImage,
      createdAt: users.createdAt,
    });

    req.session.userId = user.id;
    req.session.role = user.role;

    return res.status(201).json({ user });
  } catch (err) {
    console.error("[Register Error]", err);
    return res.status(500).json({ error: "Registration failed. Please try again." });
  }
});

// POST /api/auth/login
authRouter.post("/login", authLimiter, validate(loginSchema), async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    if (!user.isActive) {
      return res.status(403).json({ error: "Your account has been suspended. Please contact support." });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    req.session.userId = user.id;
    req.session.role = user.role;

    return res.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        rating: user.rating,
        ratingCount: user.ratingCount,
        phoneVerified: user.phoneVerified,
        profileImage: user.profileImage,
        isDemo: user.isDemo,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error("[Login Error]", err);
    return res.status(500).json({ error: "Login failed. Please try again." });
  }
});

// POST /api/auth/logout
authRouter.post("/logout", (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out successfully." });
  });
});

// GET /api/auth/me
authRouter.get("/me", async (req: Request, res: Response) => {
  if (!req.session?.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  try {
    const [user] = await db.select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      role: users.role,
      rating: users.rating,
      ratingCount: users.ratingCount,
      phoneVerified: users.phoneVerified,
      profileImage: users.profileImage,
      isDemo: users.isDemo,
      createdAt: users.createdAt,
    }).from(users).where(eq(users.id, req.session.userId)).limit(1);

    if (!user) {
      req.session.destroy(() => {});
      return res.status(401).json({ error: "Session invalid" });
    }
    return res.json({ user });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch user" });
  }
});

// PATCH /api/auth/switch-role
authRouter.patch("/switch-role", async (req: Request, res: Response) => {
  if (!req.session?.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  const { role } = req.body;
  if (!["lite", "heavy"].includes(role)) {
    return res.status(400).json({ error: "Invalid role. Must be 'lite' or 'heavy'." });
  }
  try {
    const [user] = await db.update(users)
      .set({ role, updatedAt: new Date().toISOString() })
      .where(eq(users.id, req.session.userId))
      .returning({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        role: users.role,
        rating: users.rating,
        ratingCount: users.ratingCount,
        phoneVerified: users.phoneVerified,
        profileImage: users.profileImage,
        createdAt: users.createdAt,
      });

    req.session.role = user.role;
    return res.json({ user });
  } catch (err) {
    return res.status(500).json({ error: "Failed to switch role" });
  }
});

// PATCH /api/auth/profile
authRouter.patch("/profile", async (req: Request, res: Response) => {
  if (!req.session?.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  try {
    const { fullName, profileImage } = req.body;
    const updateData: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    if (fullName && typeof fullName === "string") updateData.fullName = fullName.trim();
    if (profileImage !== undefined) updateData.profileImage = profileImage;

    const [user] = await db.update(users)
      .set(updateData)
      .where(eq(users.id, req.session.userId))
      .returning({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        role: users.role,
        rating: users.rating,
        ratingCount: users.ratingCount,
        phoneVerified: users.phoneVerified,
        profileImage: users.profileImage,
        createdAt: users.createdAt,
      });
    return res.json({ user });
  } catch (err) {
    return res.status(500).json({ error: "Failed to update profile" });
  }
});

// POST /api/auth/verify-phone (mock)
authRouter.post("/verify-phone", async (req: Request, res: Response) => {
  if (!req.session?.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  await db.update(users).set({ phoneVerified: true, updatedAt: new Date().toISOString() }).where(eq(users.id, req.session.userId));
  return res.json({ message: "Phone verified successfully (mock)." });
});
