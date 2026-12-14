import { Router } from "express";
import { pool } from "../db.js";
import { valideazaComanda } from "../validation.js";

const router = Router();

// Cumpărătorul trimite doar id-urile produselor; prețurile și totalul se iau din baza de date,
// ca nimeni să nu poată trimite un preț inventat.
router.post("/", async (req, res) => {
  const { erori, date } = valideazaComanda(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // FOR UPDATE blochează produsele până la final: același produs nu poate fi vândut de două ori
    const [produse] = await conn.query(
      "SELECT id, user_id, titlu, pret, inStoc FROM produse WHERE id IN (?) FOR UPDATE",
      [date.produse]
    );

    let problema = null;
    if (produse.length !== date.produse.length) problema = "Unul dintre produse nu mai există";
    else if (produse.some((p) => !p.inStoc)) {
      const vandute = produse.filter((p) => !p.inStoc).map((p) => p.titlu);
      problema = `Produs deja vândut: ${vandute.join(", ")}`;
    } else if (produse.some((p) => p.pret === null)) problema = "Un produs nu are preț";
    else if (produse.some((p) => p.user_id === req.user.id))
      problema = "Nu îți poți cumpăra propriile produse";

    if (problema) {
      await conn.rollback();
      return res.status(409).json({ error: problema });
    }

    const total = produse.reduce((suma, p) => suma + Number(p.pret), 0);

    const [result] = await conn.query(
      "INSERT INTO comenzi (user_id, nume, telefon, adresa, total) VALUES (?, ?, ?, ?, ?)",
      [req.user.id, date.nume, date.telefon, date.adresa, total]
    );
    const comandaId = result.insertId;

    await conn.query(
      "INSERT INTO comenzi_produse (comanda_id, produs_id, titlu, pret) VALUES ?",
      [produse.map((p) => [comandaId, p.id, p.titlu, p.pret])]
    );

    // Produsele vândute ies din stoc și apar ca „Sold Out” în magazin
    await conn.query("UPDATE produse SET inStoc = FALSE WHERE id IN (?)", [date.produse]);

    await conn.commit();
    res.status(201).json({ id: comandaId, total, produse: produse.length });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

// GET /comenzi: comenzile utilizatorului autentificat, cele mai noi primele
router.get("/", async (req, res) => {
  const [comenzi] = await pool.query(
    `SELECT id, nume, telefon, adresa, total, created_at
     FROM comenzi WHERE user_id = ? ORDER BY created_at DESC, id DESC`,
    [req.user.id]
  );
  if (comenzi.length === 0) return res.json([]);

  const [randuri] = await pool.query(
    `SELECT cp.id, cp.comanda_id, cp.produs_id, cp.titlu, cp.pret, p.imagine
     FROM comenzi_produse cp
     LEFT JOIN produse p ON p.id = cp.produs_id
     WHERE cp.comanda_id IN (?)
     ORDER BY cp.id`,
    [comenzi.map((c) => c.id)]
  );

  res.json(
    comenzi.map((c) => ({
      ...c,
      total: Number(c.total),
      produse: randuri
        .filter((r) => r.comanda_id === c.id)
        .map((r) => ({
          rand: r.id, // id-ul rândului din comenzi_produse, folosit ca key în listă
          id: r.produs_id,
          titlu: r.titlu,
          pret: Number(r.pret),
          imagine: r.imagine,
        })),
    }))
  );
});

export default router;
