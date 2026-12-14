// Validare pe server: datele de la client nu sunt niciodată de încredere.
// Valorile trebuie să fie identice cu ENUM-ul din database/schema.sql și cu frontend/src/constants.js
export const CONDITII = ["new", "used", "open-box"];
const TITLU_MAX = 100;
const PRET_MAX = 1000000;

// Câmpuri text opționale, cu lungimea maximă din schema.sql (restul sunt ignorate)
const CAMPURI_TEXT = { brand: 100, descriere: 2000, specificatii: 2000 };

// Poza poate fi: una încărcată prin POST /upload, una din frontend/public/img sau un link https
const IMAGINE_PERMISA = [
  /^\/uploads\/[a-f0-9-]+\.(jpg|png|webp)$/,
  /^\/img\/[^/\\]+$/,
  /^https?:\/\/[^\s"'<>]+$/,
];

export function imaginePermisa(valoare) {
  return valoare.length <= 255 && !valoare.includes("..") && IMAGINE_PERMISA.some((r) => r.test(valoare));
}

// partial = true pentru PATCH (se verifică doar câmpurile trimise)
export function valideazaProdus(body, { partial = false } = {}) {
  const erori = [];
  const date = {};

  if (!partial || body.titlu !== undefined) {
    if (typeof body.titlu !== "string" || body.titlu.trim() === "") {
      erori.push("titlu este obligatoriu");
    } else if (body.titlu.trim().length > TITLU_MAX) {
      erori.push(`titlu are maximum ${TITLU_MAX} de caractere`);
    } else {
      date.titlu = body.titlu.trim();
    }
  }

  if (!partial || body.conditie !== undefined) {
    const c = body.conditie ?? "new";
    if (!CONDITII.includes(c)) {
      erori.push(`conditie trebuie să fie una din: ${CONDITII.join(", ")}`);
    } else {
      date.conditie = c;
    }
  }

  if (body.inStoc !== undefined) {
    if (typeof body.inStoc !== "boolean") {
      erori.push("inStoc trebuie să fie true sau false");
    } else {
      date.inStoc = body.inStoc;
    }
  } else if (!partial) {
    date.inStoc = false;
  }

  // null sau lipsă înseamnă fără categorie
  if (!partial || body.categorie_id !== undefined) {
    const c = body.categorie_id ?? null;
    if (c !== null && (!Number.isInteger(c) || c <= 0)) {
      erori.push("categorie_id trebuie să fie un id valid sau null");
    } else {
      date.categorie_id = c;
    }
  }

  // Prețul e opțional: null înseamnă „preț la cerere”
  if (body.pret !== undefined) {
    const p = body.pret;
    if (p === null || p === "") {
      date.pret = null;
    } else if (typeof p !== "number" || !Number.isFinite(p) || p < 0 || p > PRET_MAX) {
      erori.push(`pret trebuie să fie un număr între 0 și ${PRET_MAX}`);
    } else {
      date.pret = Math.round(p * 100) / 100;
    }
  }

  // Câmpuri opționale permise în lista albă; textul gol șterge valoarea
  for (const [camp, max] of Object.entries(CAMPURI_TEXT)) {
    if (body[camp] === null) {
      date[camp] = null;
    } else if (typeof body[camp] === "string") {
      const valoare = body[camp].trim();
      if (valoare.length > max) {
        erori.push(`${camp} are maximum ${max} de caractere`);
      } else {
        date[camp] = valoare === "" ? null : valoare;
      }
    }
  }

  if (body.imagine === null || body.imagine === "") {
    date.imagine = null;
  } else if (typeof body.imagine === "string") {
    const valoare = body.imagine.trim();
    if (!imaginePermisa(valoare)) {
      erori.push("imagine trebuie să fie o poză încărcată sau un link https");
    } else {
      date.imagine = valoare;
    }
  }

  return { erori, date };
}

// Comanda: lista de produse și datele de livrare
export function valideazaComanda(body) {
  const erori = [];
  const date = {};

  const ids = body.produse;
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 20) {
    erori.push("produse trebuie să fie o listă cu 1-20 de id-uri");
  } else if (!ids.every((id) => Number.isInteger(id) && id > 0)) {
    erori.push("produse conține un id invalid");
  } else {
    date.produse = [...new Set(ids)];
  }

  const nume = typeof body.nume === "string" ? body.nume.trim() : "";
  if (nume.length < 2 || nume.length > 100) erori.push("nume trebuie să aibă 2-100 de caractere");
  else date.nume = nume;

  const telefon = typeof body.telefon === "string" ? body.telefon.trim() : "";
  if (!/^[0-9+() -]{6,20}$/.test(telefon)) erori.push("telefon invalid");
  else date.telefon = telefon;

  const adresa = typeof body.adresa === "string" ? body.adresa.trim() : "";
  if (adresa.length < 5 || adresa.length > 255) erori.push("adresa trebuie să aibă 5-255 de caractere");
  else date.adresa = adresa;

  return { erori, date };
}

// Id-urile din adresă vin ca text; se acceptă doar numere întregi pozitive
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
