import { Router } from "express";
import { pool } from "../db.js";
import { parseId } from "../validation.js";

const router = Router();

// Magazinul public: oricine vede produsele tuturor vânzătorilor, doar pentru citire.
// Se trimite doar numele vânzătorului, fără email, user_id sau alte date ale contului.
// Adăugarea, modificarea și ștergerea rămân în /produse, protejate cu token.
const SELECT_SHOP = `
  SELECT p.id, p.titlu, p.inStoc, p.conditie, c.nume AS categorie_nume,
         p.brand, p.pret, p.imagine, p.descriere, p.specificatii, p.created_at,
         u.nume AS vanzator
  FROM produse p
  JOIN users u ON u.id = p.user_id
  LEFT JOIN categorii c ON c.id = p.categorie_id
`;

// MariaDB întoarce BOOLEAN ca 0 sau 1, iar DECIMAL ca text
function mapShop(row) {
  return {
    ...row,
    inStoc: Boolean(row.inStoc),
    pret: row.pret === null ? null : Number(row.pret),
  };
}

// GET /shop (întâi cele în stoc, apoi cele mai noi)
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_SHOP} ORDER BY p.inStoc DESC, p.created_at DESC, p.id DESC`
  );
  res.json(rows.map(mapShop));
});

// GET /shop/:id
router.get("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id invalid" });

  const [rows] = await pool.query(`${SELECT_SHOP} WHERE p.id = ?`, [id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: "Produsul nu există" });
  }
  res.json(mapShop(rows[0]));
});

export default router;
