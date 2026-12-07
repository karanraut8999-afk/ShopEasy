import cookieParser from "cookie-parser";
import express from "express";
import { env } from "./lib/env";
import { errorHandler } from "./middleware/errorHandler";
import { accountRouter } from "./routes/account.routes";
import { authRouter } from "./routes/auth.routes";
import { cartRouter } from "./routes/cart.routes";
import { catalogRouter } from "./routes/catalog.routes";
import { wishlistRouter } from "./routes/wishlist.routes";
import { categoryRouter } from "./routes/category.routes";
import { adminRouter } from "./routes/admin.routes";

export function createApp() {
  const app = express();

  // Lightweight CORS + security headers without extra middleware packages
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && origin === env.CLIENT_ORIGIN) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader(
        "Access-Control-Allow-Methods",
        "GET,POST,PUT,PATCH,DELETE,OPTIONS",
      );
      res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type,Authorization",
      );
    }
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.use(express.json({ limit: "256kb" }));
  app.use(cookieParser());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "veloura-api" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/products", catalogRouter);
  app.use("/api/cart", cartRouter);
  app.use("/api/wishlist", wishlistRouter);
  app.use("/api/account", accountRouter);
  app.use("/api", accountRouter);
  app.use("/api/categories", categoryRouter);
  app.use("/api/admin", adminRouter);

  app.use((_req, res) => {
    res.status(404).json({ message: "Endpoint not found", code: "NOT_FOUND" });
  });

  app.use(errorHandler);
  return app;
}
