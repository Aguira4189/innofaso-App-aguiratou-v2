import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();


import dashboardRoutes from "./routes/dashboard.js";
import bulletinsRoutes from "./routes/bulletins.js";
import pointsRoutes    from "./routes/points.js";
import alertesRoutes   from "./routes/alertes.js";
import mesuresRoutes   from "./routes/mesures.js";

const app = express();

app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001"],
  credentials: false,
}));
app.use(express.json());

// ── Routes API ─────────────────────────────────────────────
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/bulletins", bulletinsRoutes);
app.use("/api/points",    pointsRoutes);
app.use("/api/alertes",   alertesRoutes);
app.use("/api/mesures",   mesuresRoutes);

// ── Health check ───────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

const PORT = process.env.PORT || 4001;
app.listen(PORT, () => {
  console.log(`✅ Backend InnoFaso → http://localhost:${PORT}`);
});
