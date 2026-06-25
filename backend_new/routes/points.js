/**
 * routes/points.js
 * Points de prélèvement avec derniers résultats
 */

import express from "express";
import { db } from "../db.js";

const router = express.Router();

// GET /api/points — tous les points avec dernier résultat EB
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        sp.*,
        eb.resultat          AS dernier_resultat,
        eb.valeur_ufc        AS derniere_valeur,
        eb.seuil_ufc         AS dernier_seuil,
        eb.semaine           AS derniere_semaine,
        eb.annee             AS derniere_annee,
        eb.date_analyse      AS derniere_date,
        salmo.detected       AS salmo_detected,
        salmo.resultat       AS salmo_resultat,
        salmo.semaine        AS salmo_semaine
      FROM sampling_points sp
      LEFT JOIN mesures_labo eb ON eb.point_code = sp.code
        AND eb.parametre = 'enterobacteries'
        AND eb.id = (
          SELECT MAX(m2.id) FROM mesures_labo m2
          WHERE m2.point_code = sp.code AND m2.parametre = 'enterobacteries'
        )
      LEFT JOIN mesures_labo salmo ON salmo.point_code = sp.code
        AND salmo.parametre = 'salmonelles'
        AND salmo.id = (
          SELECT MAX(m3.id) FROM mesures_labo m3
          WHERE m3.point_code = sp.code AND m3.parametre = 'salmonelles'
        )
      ORDER BY sp.zone_id, sp.code
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/points/:code — un point avec son historique complet
router.get("/:code", async (req, res) => {
  try {
    const [sp] = await db.query(
      "SELECT * FROM sampling_points WHERE code = ?",
      [req.params.code]
    );
    if (!sp.length) return res.status(404).json({ error: "Point introuvable" });

    const [historique] = await db.query(`
      SELECT semaine, annee, parametre, valeur_ufc, seuil_ufc,
             detected, resultat, type_prelevement, date_analyse, date_import
      FROM mesures_labo
      WHERE point_code = ?
      ORDER BY annee DESC, semaine DESC
      LIMIT 52
    `, [req.params.code]);

    const [alertes] = await db.query(`
      SELECT niveau, message, date_alerte, resolue
      FROM alertes
      WHERE point_code = ?
      ORDER BY date_alerte DESC
      LIMIT 10
    `, [req.params.code]);

    res.json({ ...sp[0], historique, alertes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
