import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { db } from "../db.js";
import { parseBulletin } from "../services/bulletinParser.js";

const router = express.Router();

// ── Multer ────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
    cb(null, unique);
  },
});
const upload = multer({ storage });

// ── GET /api/bulletins/list ───────────────────────────────
router.get("/list", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, reference, type_parametre, semaine, annee,
              type_prelevement, nb_conformes, nb_ns, nb_n2, date_import
       FROM bulletins
       ORDER BY date_import DESC
       LIMIT 50`
    );
    res.json({ success: true, bulletins: rows });
  } catch (err) {
    console.error("GET /bulletins/list:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST /api/bulletins/preview ───────────────────────────
router.post("/preview", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Aucun fichier reçu" });
  }
  try {
    const parsed = await parseBulletin(req.file.path);
    // { rows, parametre, semaine, annee, ref, typePrelevement }

    // Vérifie quels pointCode existent dans sampling_points
    const codes = [...new Set(parsed.rows.map(r => r.pointCode))];
    let connusSet = new Set();
    if (codes.length > 0) {
      const [dbPoints] = await db.query(
        `SELECT code FROM sampling_points WHERE code IN (?)`,
        [codes]
      );
      connusSet = new Set(dbPoints.map(p => p.code));
    }

    const rowsAnnotes = parsed.rows.map(r => ({
      ...r,
      connu: connusSet.has(r.pointCode),
    }));

    res.json({
      parametre:         parsed.parametre,
      semaine:           parsed.semaine,
      annee:             parsed.annee,
      typePrelevement:   parsed.typePrelevement,
      referenceBulletin: parsed.ref,
      lignes_connues:    rowsAnnotes.filter(r => r.connu).length,
      lignes_inconnues:  rowsAnnotes.filter(r => !r.connu).length,
      apercu:            rowsAnnotes.slice(0, 10),
      tous:              rowsAnnotes,
      filePath:          req.file.path,
    });
  } catch (err) {
    console.error("POST /bulletins/preview:", err);
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/bulletins/import ────────────────────────────
router.post("/import", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Aucun fichier reçu" });
  }
  try {
    const parsed = await parseBulletin(req.file.path);
    const { rows, parametre, semaine, annee, ref, typePrelevement } = parsed;

    // Vérifie points connus dans sampling_points
    const codes = [...new Set(rows.map(r => r.pointCode))];
    let connusSet = new Set();
    if (codes.length > 0) {
      const [dbPoints] = await db.query(
        `SELECT code FROM sampling_points WHERE code IN (?)`,
        [codes]
      );
      connusSet = new Set(dbPoints.map(p => p.code));
    }

    const lignesValides   = rows.filter(r => connusSet.has(r.pointCode));
    const lignesInconnus  = rows.filter(r => !connusSet.has(r.pointCode));

    const nb_conformes       = lignesValides.filter(r => r.resultat === "SC").length;
    const nb_ns              = lignesValides.filter(r => r.resultat === "NS").length;
    const nb_n2              = lignesValides.filter(r => r.resultat === "N2").length;
    const nb_salmo_detectees = lignesValides.filter(
      r => r.parametre === "salmonelles" && r.detected === true
    ).length;

    // 1. Insère dans bulletins
    const [result] = await db.query(
      `INSERT INTO bulletins
         (reference, type_parametre, semaine, annee, type_prelevement,
          nb_points, nb_conformes, nb_ns, nb_n2, nb_salmo_detectees, nom_fichier)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        ref, parametre, semaine ?? null, annee ?? null, typePrelevement,
        lignesValides.length, nb_conformes, nb_ns, nb_n2,
        nb_salmo_detectees, path.basename(req.file.path),
      ]
    );
    const bulletinId = result.insertId;

    // 2. Insère dans mesures_labo
    let alertes_generees = 0;
    if (lignesValides.length > 0) {
      const mesureValues = lignesValides.map(r => [
        r.pointCode,
        r.parametre,
        r.semaine  ?? semaine,
        r.annee    ?? annee,
        r.typePrelevement ?? typePrelevement,
        r.valeurUfc  ?? null,
        r.seuil      ?? null,
        r.detected !== null ? (r.detected ? 1 : 0) : null,
        r.resultat   ?? null,
        ref,
        r.dateAnalyse  ?? null,
        r.dateLecture  ?? null,
        r.replicats    ?? 1,
      ]);
      await db.query(
        `INSERT INTO mesures_labo
           (point_code, parametre, semaine, annee, type_prelevement,
            valeur_ufc, seuil_ufc, detected, resultat,
            reference_bulletin, date_analyse, date_lecture, replicats)
         VALUES ?`,
        [mesureValues]
      );

      // 3. Récupère les IDs des mesures qu'on vient d'insérer pour les alertes
      const [mesuresInserted] = await db.query(
        `SELECT id, point_code, resultat, parametre
         FROM mesures_labo
         WHERE reference_bulletin = ? AND semaine = ? AND annee = ?`,
        [ref, semaine, annee]
      );

      // 4. Génère alertes pour NS → "attention", N2 → "critique"
      const alerteRows = mesuresInserted
        .filter(m => m.resultat === "NS" || m.resultat === "N2")
        .map(m => [
          m.point_code,
          m.id,
          m.resultat === "N2" ? "critique" : "attention",  // ENUM correct
          m.parametre,
          m.resultat === "N2"
            ? `Dépassement critique (N2) — ${m.parametre} — point ${m.point_code}`
            : `Non-conformité (NS) — ${m.parametre} — point ${m.point_code}`,
          semaine,
          annee,
        ]);

      if (alerteRows.length > 0) {
        await db.query(
          `INSERT INTO alertes
             (point_code, mesure_id, niveau, parametre, message, semaine, annee)
           VALUES ?`,
          [alerteRows]
        );
        alertes_generees = alerteRows.length;
      }
    }

    res.json({
      success: true,
      bulletinId,
      lignes_importees:  lignesValides.length,
      alertes_generees,
      erreurs: lignesInconnus.map(r => ({ code: r.pointCode })),
    });
  } catch (err) {
    console.error("POST /bulletins/import:", err);
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/bulletins/:id ─────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    // Récupère les mesure_ids liés à ce bulletin via reference
    const [bull] = await db.query(
      `SELECT reference FROM bulletins WHERE id = ?`, [req.params.id]
    );
    if (bull.length > 0) {
      const ref = bull[0].reference;
      // Supprime alertes via mesure_id
      await db.query(
        `DELETE a FROM alertes a
         INNER JOIN mesures_labo m ON a.mesure_id = m.id
         WHERE m.reference_bulletin = ?`,
        [ref]
      );
      // Supprime mesures
      await db.query(
        `DELETE FROM mesures_labo WHERE reference_bulletin = ?`, [ref]
      );
    }
    await db.query(`DELETE FROM bulletins WHERE id = ?`, [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /bulletins/:id:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;