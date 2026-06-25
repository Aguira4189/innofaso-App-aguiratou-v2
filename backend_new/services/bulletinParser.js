/**
 * bulletinParser.js — InnoFaso
 * Testé sur les bulletins réels 2iE (salmo + EB)
 * Format mammoth : une cellule = une ligne de texte
 */

import mammoth from "mammoth";
import * as XLSX from "xlsx";
import fs from "fs";

function extractPointCode(s) {
  const m = String(s).trim().match(/^(\d+\.\d+(?:\.\d+)?)/);
  return m ? m[1] : null;
}

function parseUFC(raw) {
  if (!raw) return null;
  const s = String(raw).toLowerCase().trim();
  const lt = s.match(/(?:inf[eé]rieur\s*[aà]|<)\s*([\d.,]+)/);
  if (lt) {
    const orig = lt[1];
    let num = orig.replace(",", ".");
    // "1.100" = notation française milliers → 1.1
    if (/^\d+\.\d{3}$/.test(orig)) {
      num = String(parseInt(orig.replace(".", "")) / 1000);
    }
    const v = parseFloat(num);
    return isNaN(v) ? null : v;
  }
  const n = parseFloat(s.replace(",", "."));
  return isNaN(n) ? null : n;
}

function parseDetected(raw) {
  if (!raw) return null;
  const s = String(raw).toLowerCase();
  if (s.includes("non détect") || s.includes("non detect") ||
      s.includes("absence") || s.includes("absent")) return false;
  if (s.includes("détect") || s.includes("detect") ||
      s.includes("présent") || s.includes("present")) return true;
  return null;
}

function parseSeuil(raw) {
  if (!raw) return null;
  const m = String(raw).match(/<\s*(\d+)/);
  return m ? parseInt(m[1]) : null;
}

function calcResultat(parametre, valeurUfc, seuil, detected) {
  if (parametre === "salmonelles") {
    if (detected === null) return null;
    return detected ? "N2" : "SC";
  }
  if (valeurUfc === null || seuil === null) return null;
  if (valeurUfc < seuil * 0.5) return "SC";
  if (valeurUfc < seuil) return "NS";
  return "N2";
}

function detectParametre(text) {
  const l = text.toLowerCase();
  if (l.includes("salmonell")) return "salmonelles";
  if (l.includes("entérobact") || l.includes("enterobact")) return "enterobacteries";
  return null;
}

function extractSemaine(text) {
  const m = text.match(/semaine\s*n[°o]?\s*[\u00a0:\s]*(\d+)/i);
  return m ? parseInt(m[1]) : null;
}

function extractRef(text) {
  const m = text.match(/rapport\s+d[''\u2019]analyse\s+n[°o]?\s*([\d-]+)/i);
  return m ? m[1].trim() : null;
}

function extractAnnee(text) {
  const m = text.match(/\b(202\d)\b/);
  return m ? parseInt(m[1]) : new Date().getFullYear();
}

function extractDate(text, label) {
  const re = new RegExp(label + "\\s*[:\\u00a0]?\\s*([\\d/]+)", "i");
  const m = text.match(re);
  if (!m) return null;
  const parts = m[1].split("/");
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1].padStart(2,"0")}-${parts[0].padStart(2,"0")}`;
  }
  return null;
}

function mergeReplicats(rows) {
  const map = new Map();
  for (const r of rows) {
    const key = `${r.pointCode}|${r.parametre}`;
    if (!map.has(key)) {
      map.set(key, { ...r, replicats: 1 });
    } else {
      const ex = map.get(key);
      ex.replicats++;
      if (r.parametre === "enterobacteries" &&
          r.valeurUfc !== null && ex.valeurUfc !== null) {
        ex.valeurUfc = Math.max(ex.valeurUfc, r.valeurUfc);
      }
      if (r.parametre === "salmonelles" && r.detected === true) {
        ex.detected = true;
      }
    }
  }
  for (const r of map.values()) {
    r.resultat = calcResultat(r.parametre, r.valeurUfc, r.seuil, r.detected);
  }
  return Array.from(map.values());
}

// ── DOCX ─────────────────────────────────────────────────
async function parseDocx(filePath) {
  const result = await mammoth.extractRawText({ path: filePath });
  const text = result.value;

  const parametre = detectParametre(text);
  if (!parametre) throw new Error("Paramètre non reconnu (EB ou Salmo attendu)");

  const semaine = extractSemaine(text);
  const annee   = extractAnnee(text);
  const ref      = extractRef(text) || `BULL-${annee}-${String(semaine ?? 0).padStart(2,"0")}`;
  const dateAnalyse = extractDate(text, "date d[''\u2019]analyse");
  const dateLecture = extractDate(text, "date de lecture");

  let typePrelevement = "Hebdomadaire";
  if (text.toLowerCase().includes("trimestriel")) typePrelevement = "Trimestriel";
  else if (text.toLowerCase().includes("mensuel"))  typePrelevement = "Mensuel";

  // Une ligne par cellule — on filtre les vides
  const blocs = text.split("\n").map(l => l.trim()).filter(l => l.length > 0);

  const rows = [];

  for (let i = 0; i < blocs.length - 1; i++) {
    const pointCode = extractPointCode(blocs[i]);
    if (!pointCode) continue;

    const valBloc  = blocs[i + 1] ?? "";
    const specBloc = blocs[i + 2] ?? "";

    if (parametre === "enterobacteries") {
      const valeurUfc = parseUFC(valBloc);
      // Valide que le bloc suivant est bien une valeur EB
      if (valeurUfc === null && !valBloc.toLowerCase().includes("inférieur")) continue;
      const seuil = parseSeuil(specBloc) || 10;
      rows.push({
        pointCode, parametre: "enterobacteries",
        semaine, annee, typePrelevement,
        valeurUfc, seuil, detected: null,
        resultat: calcResultat("enterobacteries", valeurUfc, seuil, null),
        referenceBulletin: ref, dateAnalyse, dateLecture,
      });
    } else {
      const detected = parseDetected(valBloc);
      if (detected === null) continue;
      rows.push({
        pointCode, parametre: "salmonelles",
        semaine, annee, typePrelevement,
        valeurUfc: null, seuil: null, detected,
        resultat: calcResultat("salmonelles", null, null, detected),
        referenceBulletin: ref, dateAnalyse, dateLecture,
      });
    }
  }

  if (rows.length === 0) throw new Error("Aucune ligne extraite du bulletin");
  return { rows: mergeReplicats(rows), parametre, semaine, annee, ref, typePrelevement };
}

// ── XLSX ─────────────────────────────────────────────────
async function parseXlsx(filePath) {
  const buf = fs.readFileSync(filePath);
  const wb  = XLSX.read(buf, { type: "buffer" });

  const sheetName = wb.SheetNames.find(n =>
    n.toLowerCase().includes("eb") || n.toLowerCase().includes("salmo")
  ) || wb.SheetNames[0];

  const ws   = wb.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });

  const parametre = sheetName.toLowerCase().includes("salmo")
    ? "salmonelles" : "enterobacteries";

  const rows  = [];
  const annee = new Date().getFullYear();
  let semaine = null;
  const ref   = `XLSX-${annee}`;

  for (const row of data) {
    for (const cell of row) {
      const s = extractSemaine(String(cell));
      if (s) semaine = s;
    }
    const pointCode = extractPointCode(row[0]);
    if (!pointCode) continue;

    if (parametre === "enterobacteries") {
      const valeurUfc = parseUFC(row[1]);
      const seuil     = parseSeuil(row[2]) || 10;
      rows.push({
        pointCode, parametre,
        semaine: semaine || 1, annee,
        typePrelevement: "Hebdomadaire",
        valeurUfc, seuil, detected: null,
        resultat: calcResultat(parametre, valeurUfc, seuil, null),
        referenceBulletin: ref, dateAnalyse: null, dateLecture: null,
      });
    } else {
      const detected = parseDetected(row[1]);
      rows.push({
        pointCode, parametre,
        semaine: semaine || 1, annee,
        typePrelevement: "Hebdomadaire",
        valeurUfc: null, seuil: null, detected,
        resultat: calcResultat(parametre, null, null, detected),
        referenceBulletin: ref, dateAnalyse: null, dateLecture: null,
      });
    }
  }

  if (rows.length === 0) throw new Error("Aucune donnée trouvée dans le fichier Excel");
  return { rows: mergeReplicats(rows), parametre, semaine, annee, ref, typePrelevement: "Hebdomadaire" };
}

// ── EXPORT ───────────────────────────────────────────────
export async function parseBulletin(filePath) {
  const ext = filePath.split(".").pop().toLowerCase();
  if (ext === "docx" || ext === "doc") return parseDocx(filePath);
  if (ext === "xlsx" || ext === "xls") return parseXlsx(filePath);
  throw new Error(`Format non supporté : .${ext}`);
}