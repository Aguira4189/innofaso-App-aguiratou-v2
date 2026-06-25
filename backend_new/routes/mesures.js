/**
 * routes/mesures.js
 * Statistiques et historique des mesures labo
 */

import express from "express";
import { db } from "../db.js";

const router = express.Router();

// GET /api/mesures/evolution — stats SC/NS/N2 par semaine
router.get("/evolution", async (req, res) => {
  try {
    const { parametre = "enterobacteries", limit = 20 } = req.query;
    const [rows] = await db.query(`
      SELECT semaine, annee,
             SUM(resultat='SC') AS sc,
             SUM(resultat='NS') AS ns,
             SUM(resultat='N2') AS n2,
             COUNT(*) AS total,
             ROUND(SUM(resultat='SC')/COUNT(*)*100,1) AS taux_conformite
      FROM mesures_labo
      WHERE parametre = ?
      GROUP BY annee, semaine
      ORDER BY annee ASC, semaine ASC
      LIMIT ?
    `, [parametre, parseInt(limit)]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/mesures/historique — liste paginée des mesures
router.get("/historique", async (req, res) => {
  try {
    const {
      zone, resultat, semaine, annee,
      parametre, limit = 50, offset = 0,
    } = req.query;

    let where = [];
    const params = [];

    if (zone) { where.push("sp.zone_id = ?"); params.push(zone); }
    if (resultat) { where.push("ml.resultat = ?"); params.push(resultat); }
    if (semaine) { where.push("ml.semaine = ?"); params.push(parseInt(semaine)); }
    if (annee) { where.push("ml.annee = ?"); params.push(parseInt(annee)); }
    if (parametre) { where.push("ml.parametre = ?"); params.push(parametre); }

    const whereClause = where.length ? "WHERE " + where.join(" AND ") : "";

    const [rows] = await db.query(`
      SELECT
        ml.id, ml.point_code, sp.nom AS point_nom,
        sp.zone_nom AS zone, sp.salle,
        ml.parametre, ml.semaine, ml.annee,
        ml.type_prelevement, ml.valeur_ufc, ml.seuil_ufc,
        ml.detected, ml.resultat,
        ml.reference_bulletin, ml.date_analyse, ml.date_import
      FROM mesures_labo ml
      JOIN sampling_points sp ON sp.code = ml.point_code
      ${whereClause}
      ORDER BY ml.annee DESC, ml.semaine DESC, ml.date_import DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit), parseInt(offset)]);

    const [[{ count }]] = await db.query(`
      SELECT COUNT(*) AS count
      FROM mesures_labo ml
      JOIN sampling_points sp ON sp.code = ml.point_code
      ${whereClause}
    `, params);

    res.json({ rows, total: count, limit: parseInt(limit), offset: parseInt(offset) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/mesures/zones — statut actuel par zone
router.get("/zones", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        sp.zone_id,
        sp.zone_nom,
        COUNT(DISTINCT sp.code)         AS nb_points,
        SUM(ml.resultat = 'SC')         AS nb_sc,
        SUM(ml.resultat = 'NS')         AS nb_ns,
        SUM(ml.resultat = 'N2')         AS nb_n2,
        CASE
          WHEN SUM(ml.resultat = 'N2') > 0 THEN 'N2'
          WHEN SUM(ml.resultat = 'NS') > 0 THEN 'NS'
          WHEN COUNT(ml.id) > 0 THEN 'SC'
          ELSE NULL
        END AS statut_zone
      FROM sampling_points sp
      LEFT JOIN mesures_labo ml ON ml.point_code = sp.code
        AND ml.parametre = 'enterobacteries'
        AND ml.id = (
          SELECT MAX(m2.id) FROM mesures_labo m2
          WHERE m2.point_code = sp.code AND m2.parametre = 'enterobacteries'
        )
      GROUP BY sp.zone_id, sp.zone_nom
      ORDER BY sp.zone_id
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/mesures/semaines — liste des semaines disponibles
router.get("/semaines", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT DISTINCT semaine, annee, type_prelevement,
             COUNT(*) AS nb_mesures
      FROM mesures_labo
      GROUP BY annee, semaine, type_prelevement
      ORDER BY annee DESC, semaine DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
