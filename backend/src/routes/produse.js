import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaProdus } from "../validation.js";

const router = Router();

// Etapa 10: utilizator demo fix. În Etapa 11 este înlocuit cu id-ul din token.
const DEMO_USER_ID = 1;

// JOIN cu categorii, ca răspunsul să conțină și numele categoriei
const SELECT_PRODUS = `
  SELECT p.id, p.titlu, p.inStoc, p.conditie, p.categorie_id,
         c.nume AS categorie_nume, p.brand, p.pret, p.imagine,
         p.descriere, p.specificatii, p.created_at
  FROM produse p
  LEFT JOIN categorii c ON c.id = p.categorie_id
`;

// MariaDB întoarce BOOLEAN ca 0 sau 1, iar DECIMAL ca text
function mapProdus(row) {
  return {
    ...row,
    inStoc: Boolean(row.inStoc),
    pret: row.pret === null ? null : Number(row.pret),
  };
}

async function getProdus(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_PRODUS} WHERE p.id = ? AND p.user_id = ?`,
    [id, userId]
  );
  return rows.length ? mapProdus(rows[0]) : null;
}

// Validează :id și încarcă produsul, sau răspunde cu 400 / 404
async function loadProdus(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }

  const produs = await getProdus(id, DEMO_USER_ID);
  if (!produs) {
    res.status(404).json({ error: "Produsul nu există" });
    return null;
  }

  return produs;
}

// GET /produse (întâi cele în stoc, apoi cele mai noi)
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_PRODUS} WHERE p.user_id = ? ORDER BY p.inStoc DESC, p.created_at DESC, p.id DESC`,
    [DEMO_USER_ID]
  );
  res.json(rows.map(mapProdus));
});

// GET /produse/:id
router.get("/:id", async (req, res) => {
  const produs = await loadProdus(req, res);
  if (produs) res.json(produs);
});

// POST /produse
router.post("/", async (req, res) => {
  const { erori, date } = valideazaProdus(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  // Semnele de întrebare țin datele în afara textului SQL: fără SQL injection
  const [result] = await pool.query(
    `INSERT INTO produse
       (user_id, categorie_id, titlu, inStoc, conditie, brand, imagine, descriere, specificatii)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      DEMO_USER_ID,
      date.categorie_id,
      date.titlu,
      date.inStoc,
      date.conditie,
      date.brand ?? null,
      date.imagine ?? null,
      date.descriere ?? null,
      date.specificatii ?? null,
    ]
  );

  res.status(201).json(await getProdus(result.insertId, DEMO_USER_ID));
});

// PATCH /produse/:id (modificare parțială)
router.patch("/:id", async (req, res) => {
  const produs = await loadProdus(req, res);
  if (!produs) return;

  const { erori, date } = valideazaProdus(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const coloane = Object.keys(date); // doar câmpurile acceptate de valideazaProdus
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }

  const set = coloane.map((col) => `${col} = ?`).join(", ");
  await pool.query(
    `UPDATE produse SET ${set} WHERE id = ? AND user_id = ?`,
    [...coloane.map((col) => date[col]), produs.id, DEMO_USER_ID]
  );

  res.json(await getProdus(produs.id, DEMO_USER_ID));
});

// DELETE /produse/:id
router.delete("/:id", async (req, res) => {
  const produs = await loadProdus(req, res);
  if (!produs) return;

  await pool.query("DELETE FROM produse WHERE id = ? AND user_id = ?", [
    produs.id,
    DEMO_USER_ID,
  ]);
  res.status(204).end();
});

export default router;
