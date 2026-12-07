// Validare pe server: datele de la client nu sunt niciodată de încredere.
// Valorile trebuie să fie identice cu ENUM-ul din database/schema.sql și cu frontend/src/constants.js
export const CONDITII = ["new", "used", "open-box"];
const TITLU_MAX = 100;

// Câmpuri text opționale, cu lungimea maximă din schema.sql (restul sunt ignorate)
const CAMPURI_TEXT = { brand: 100, imagine: 255, descriere: 2000, specificatii: 2000 };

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

  // Câmpuri opționale permise în lista albă
  for (const [camp, max] of Object.entries(CAMPURI_TEXT)) {
    if (body[camp] !== undefined && typeof body[camp] === "string") {
      const valoare = body[camp].trim();
      if (valoare.length > max) {
        erori.push(`${camp} are maximum ${max} de caractere`);
      } else {
        date[camp] = valoare;
      }
    }
  }

  return { erori, date };
}

// Id-urile din adresă vin ca text; se acceptă doar numere întregi pozitive
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
