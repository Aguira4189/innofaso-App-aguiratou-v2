/**
 * routes/dashboard.js
 * Stats globales pour le tableau de bord
 */

import express from "express";
import { db } from "../db.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    // ── 1. Dernière mesure par point (EB uniquement pour ISH) ──
    const [lastMesures] = await db.query(`
      SELECT
        ml.point_code,
        ml.resultat,
        ml.valeur_ufc,
        ml.seuil_ufc,
        ml.semaine,
        ml.annee,
        sp.zone_id,
        sp.zone_nom
      FROM mesures_labo ml
      JOIN sampling_points sp ON sp.code = ml.point_code
      JOIN (
        SELECT point_code, MAX(id) AS last_id
        FROM mesures_labo
        WHERE parametre = 'enterobacteries'
        GROUP BY point_code
      ) last ON last.point_code = ml.point_code AND last.last_id = ml.id
    `);

    const total = lastMesures.length;
    const conformes    = lastMesures.filter(r => r.resultat === "SC").length;
    const attention    = lastMesures.filter(r => r.resultat === "NS").length;
    const nonConformes = lastMesures.filter(r => r.resultat === "N2").length;

    // ── 2. Indice Sanitaire (ISH) ──────────────────────────────
    // Formule : 100 - (N2 * 10) - (NS * 5), min 0
    const sanitaryIndex = total > 0
      ? Math.max(0, Math.round(100 - nonConformes * 10 - attention * 5))
      : 100;

    // ── 3. Zones critiques ────────────────────────────────────
    const zonesN2 = [...new Set(
      lastMesures.filter(r => r.resultat === "N2").map(r => r.zone_nom)
    )];

    // ── 4. Salmonelles dernière campagne ─────────────────────
    const [lastSalmo] = await db.query(`
      SELECT
        ml.point_code,
        ml.detected,
        ml.resultat,
        ml.semaine,
        ml.annee,
        sp.zone_nom
      FROM mesures_labo ml
      JOIN sampling_points sp ON sp.code = ml.point_code
      JOIN (
        SELECT point_code, MAX(id) AS last_id
        FROM mesures_labo
        WHERE parametre = 'salmonelles'
        GROUP BY point_code
      ) last ON last.point_code = ml.point_code AND last.last_id = ml.id
    `);
    const salmoDetectees = lastSalmo.filter(r => r.detected === 1).length;

    // ── 5. Évolution par semaine (12 dernières) ───────────────
    const [evolutionRows] = await db.query(`
      SELECT
        semaine, annee,
        SUM(resultat = 'SC') AS sc,
        SUM(resultat = 'NS') AS ns,
        SUM(resultat = 'N2') AS n2,
        COUNT(*) AS total
      FROM mesures_labo
      WHERE parametre = 'enterobacteries'
      GROUP BY annee, semaine
      ORDER BY annee DESC, semaine DESC
      LIMIT 12
    `);
    const evolution = evolutionRows.reverse();

    // ── 6. Top points non conformes ───────────────────────────
    const [topNonConformes] = await db.query(`
      SELECT
        sp.code,
        sp.nom,
        sp.zone_nom AS zone,
        sp.salle,
        ml.resultat,
        ml.valeur_ufc,
        ml.seuil_ufc,
        ml.semaine,
        ml.annee,
        ml.date_analyse,
        ml.parametre
      FROM mesures_labo ml
      JOIN sampling_points sp ON sp.code = ml.point_code
      JOIN (
        SELECT point_code, MAX(id) AS last_id
        FROM mesures_labo
        WHERE parametre = 'enterobacteries'
        GROUP BY point_code
      ) last ON last.point_code = ml.point_code AND last.last_id = ml.id
      WHERE ml.resultat IN ('NS', 'N2')
      ORDER BY ml.resultat DESC, ml.valeur_ufc DESC
      LIMIT 10
    `);

    // ── 7. Dernier bulletin importé ───────────────────────────
    const [lastBulletin] = await db.query(
      "SELECT * FROM bulletins ORDER BY date_import DESC LIMIT 1"
    );

    // ── 8. Alertes actives ────────────────────────────────────
    const [alertesActives] = await db.query(`
      SELECT
        a.id, a.niveau, a.message, a.parametre,
        a.semaine, a.annee, a.date_alerte,
        sp.code AS point_code, sp.nom AS point_nom,
        sp.zone_nom AS zone
      FROM alertes a
      JOIN sampling_points sp ON sp.code = a.point_code
      WHERE a.resolue = 0
      ORDER BY a.niveau DESC, a.date_alerte DESC
      LIMIT 20
    `);

    res.json({
      site: "InnoFaso",
      sanitaryIndex,
      stats: {
        total,
        conformes,
        attention,
        nonConformes,
        tauxConformite: total > 0 ? Math.round((conformes / total) * 100) : 0,
        salmoDetectees,
      },
      zonesN2,
      statusDistribution: { SC: conformes, NS: attention, N2: nonConformes },
      evolution,
      topNonConformes,
      alertesActives,
      dernierBulletin: lastBulletin[0] ?? null,
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
