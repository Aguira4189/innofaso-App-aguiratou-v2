/**
 * routes/alertes.js
 */

import express from "express";
import { db } from "../db.js";

const router = express.Router();

// GET /api/alertes — alertes actives
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        a.id, a.niveau, a.message, a.parametre,
        a.semaine, a.annee, a.date_alerte, a.resolue,
        sp.code AS point_code,
        sp.nom  AS point_nom,
        sp.zone_nom AS zone,
        sp.salle
      FROM alertes a
      JOIN sampling_points sp ON sp.code = a.point_code
      WHERE a.resolue = 0
      ORDER BY a.niveau DESC, a.date_alerte DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/alertes/historique — toutes les alertes
router.get("/historique", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT a.*, sp.nom AS point_nom, sp.zone_nom AS zone
      FROM alertes a
      JOIN sampling_points sp ON sp.code = a.point_code
      ORDER BY a.date_alerte DESC
      LIMIT 100
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/alertes/:id/resoudre — marque comme résolue
router.patch("/:id/resoudre", async (req, res) => {
  try {
    await db.query(
      "UPDATE alertes SET resolue = 1, date_resolution = NOW() WHERE id = ?",
      [req.params.id]
    );
    res.json({ status: "ok" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
