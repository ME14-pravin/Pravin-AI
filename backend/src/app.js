import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { randomUUID } from "node:crypto";
import calculationRoutes from "./routes/calculationRoutes.js";
import historyRoutes from "./routes/historyRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const app = express();

const defaultOrigins = ["http://localhost:5173", "http://localhost:3000"];
const configuredOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((item) => item.trim()).filter(Boolean)
  : defaultOrigins;

app.use(cors({
  origin(origin, callback) {
    if (!origin || configuredOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error("Origin not allowed by CORS"));
  },
  credentials: true
}));

app.use(cookieParser());
app.use(express.json());

app.use((req, res, next) => {
  const sid = req.cookies?.calc_sid || randomUUID();
  req.calcSessionId = sid;
  if (!req.cookies?.calc_sid) {
    res.cookie("calc_sid", sid, {
      httpOnly: true,
      sameSite: "lax"
    });
  }
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api", calculationRoutes);
app.use("/api", historyRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
