import passport from "passport";
import session from "express-session";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";

// Check for required environment variables in production
if (process.env.NODE_ENV === "production") {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new Error("Environment variable GOOGLE_CLIENT_ID not provided");
  }
  if (!process.env.GOOGLE_CLIENT_SECRET) {
    throw new Error("Environment variable GOOGLE_CLIENT_SECRET not provided");
  }
  if (!process.env.GOOGLE_CALLBACK_URL) {
    throw new Error("Environment variable GOOGLE_CALLBACK_URL not provided");
  }
  if (!process.env.SESSION_SECRET) {
    throw new Error("Environment variable SESSION_SECRET not provided");
  }
}

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week

  // Use in-memory session store for local development
  let sessionStore;
  if (process.env.NODE_ENV === "development") {
    // For ESM modules, we need to use the session directly
    sessionStore = new session.MemoryStore();
    // Note: This is a simple in-memory store that doesn't prune expired sessions
    // For production, use a proper session store
  } else {
    const pgStore = connectPg(session);
    sessionStore = new pgStore({
      conString: process.env.DATABASE_URL,
      createTableIfMissing: true,
      ttl: sessionTtl,
      tableName: "sessions",
    });
  }

  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionTtl,
      sameSite: "lax",
    },
  });
}

async function upsertUser(profile: any) {
  const user = {
    id: profile.id,
    email: profile.emails[0].value,
    firstName: profile.name.givenName,
    lastName: profile.name.familyName,
    profileImageUrl: profile.photos[0].value,
  };

  await storage.upsertUser(user);
  return user;
}

export async function setupAuth(app: Express) {
  // Trust first proxy for secure cookies in production
  if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
  }

  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  // Set up mock auth for development mode
  if (process.env.NODE_ENV === "development") {
    console.log("Setting up mock authentication for development mode");

    // Mock user for development
    const mockUser = {
      id: "dev-user-123",
      email: "dev@example.com",
      firstName: "Dev",
      lastName: "User",
      profileImageUrl:
        "https://ui-avatars.com/api/?name=Dev+User&background=random&v=1",
    };

    // Create a mock auth route for development
    app.get("/api/auth/dev-login", (req, res) => {
      req.login(mockUser, (err) => {
        if (err) {
          return res.status(500).json({ error: "Failed to log in" });
        }
        return res.redirect("/");
      });
    });

    // Store the mock user in the database
    await upsertUser({
      id: mockUser.id,
      emails: [{ value: mockUser.email }],
      name: { givenName: mockUser.firstName, familyName: mockUser.lastName },
      photos: [{ value: mockUser.profileImageUrl }],
    });
  } else {
    // Set up Google OAuth for production
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          callbackURL: process.env.GOOGLE_CALLBACK_URL!,
          scope: ["profile", "email"],
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const user = await upsertUser(profile);
            return done(null, user);
          } catch (error) {
            return done(error as Error);
          }
        }
      )
    );
  }

  passport.serializeUser((user: Express.User, cb) =>
    cb(null, (user as any).id)
  );
  passport.deserializeUser(async (id: string, cb) => {
    try {
      const user = await storage.getUser(id);
      if (!user) {
        return cb(new Error("User not found"));
      }
      return cb(null, user);
    } catch (error) {
      return cb(error as Error);
    }
  });

  // Google OAuth routes
  app.get("/api/auth/google", passport.authenticate("google"));

  app.get(
    "/api/auth/google/callback",
    passport.authenticate("google", {
      successRedirect: "/",
      failureRedirect: "/login",
    })
  );

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect("/login");
    });
  });
}

// export const isAuthenticated: RequestHandler = async (req, res, next) => {
//   // In development mode, allow access to login page
//   if (process.env.NODE_ENV === "development") {
//     // Allow access to login page without authentication
//     if (req.path === "/login" || req.path.startsWith("/api/auth/")) {
//       return next();
//     }

//     // If not logged in, redirect to the dev login endpoint
//     if (!req.isAuthenticated()) {
//       return res.redirect("/api/auth/dev-login");
//     }
//     return next();
//   }

//   // Production authentication logic
//   if (!req.isAuthenticated()) {
//     return res.status(401).json({ message: "Unauthorized" });
//   }

//   return next();
// };

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  if (process.env.NODE_ENV === "development") {
    // Allow access to login page or auth routes without setting user
    if (req.path === "/login" || req.path.startsWith("/api/auth/dev-login") || req.path.startsWith("/api/logout")) {
      return next();
    }

    // For /api/auth/user and other protected routes, ensure mock user exists
    const mockUser = {
      id: "dev-user-123",
      email: "dev@example.com",
      firstName: "Dev",
      lastName: "User",
      profileImageUrl: "https://ui-avatars.com/api/?name=Dev+User&background=random&v=1",
    };

    try {
      // Check if user exists, if not create it
      let user = await storage.getUser(mockUser.id);
      if (!user) {
        console.log("Creating mock user in database...");
        user = await storage.upsertUser(mockUser);
      }
      req.user = user;
      console.log("Mock user set:", user.id);
    } catch (error) {
      console.error("Error ensuring mock user exists:", error);
      return res.status(500).json({ message: "Authentication setup failed" });
    }

    return next();
  }

  // Production mode
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  return next();
};
