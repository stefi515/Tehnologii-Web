import { useState } from "react";
import { CONDITII } from "../constants.js";
import styles from "./ProdusForm.module.css";

const TITLU_MAX = 100;
// Produsele noi intră în stoc, ca până acum
const GOL = { titlu: "", conditie: "new", categorie_id: null, inStoc: true };

// Folosit și la adăugare (pagina cu catalogul), și la editare (pagina de detaliu).
export default function ProdusForm({
  categorii = [],
  initial = GOL,
  onSubmit,
  submitLabel = "Add to Catalog",
  resetDupaSalvare = true,
  arataStatus = false,
  vertical = false,
}) {
  const [titlu, setTitlu] = useState(initial.titlu);
  const [conditie, setConditie] = useState(initial.conditie);
  const [categorieId, setCategorieId] = useState(initial.categorie_id);
  const [inStoc, setInStoc] = useState(initial.inStoc);
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  function valideaza() {
    const t = titlu.trim();
    if (t === "") return "Product title is required.";
    if (t.length > TITLU_MAX) return `Title must be at most ${TITLU_MAX} characters.`;
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const mesaj = valideaza();

    if (mesaj) {
      setEroare(mesaj);
      return;
    }

    setEroare("");
    setTrimite(true);

    try {
      await onSubmit({
        titlu: titlu.trim(),
        conditie,
        categorie_id: categorieId,
        inStoc,
      });
      if (resetDupaSalvare) {
        setTitlu(GOL.titlu);
        setConditie(GOL.conditie);
        setCategorieId(GOL.categorie_id);
        setInStoc(GOL.inStoc);
      }
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <form
      className={vertical ? `${styles.form} ${styles.vertical}` : styles.form}
      onSubmit={handleSubmit}
      noValidate
      data-testid="form"
    >
      <label>
        Equipment Title
        <input
          type="text"
          value={titlu}
          onChange={(e) => setTitlu(e.target.value)}
          placeholder="e.g. Canon EOS 1300D"
          maxLength={TITLU_MAX}
          aria-invalid={Boolean(eroare)}
          data-testid="form-title"
        />
      </label>
      <label>
        Condition
        <select
          value={conditie}
          onChange={(e) => setConditie(e.target.value)}
          data-testid="form-conditie"
        >
          {CONDITII.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Category
        {/* valorile din select sunt text; se convertesc înapoi în număr sau null */}
        <select
          value={categorieId ?? ""}
          onChange={(e) =>
            setCategorieId(e.target.value === "" ? null : Number(e.target.value))
          }
          data-testid="form-categorie_id"
        >
          <option value="">No category</option>
          {categorii.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nume}
            </option>
          ))}
        </select>
      </label>
      {arataStatus && (
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={inStoc}
            onChange={(e) => setInStoc(e.target.checked)}
            data-testid="form-inStoc"
          />
          In Stock
        </label>
      )}
      {eroare && (
        <p className="error" data-testid="form-error">
          {eroare}
        </p>
      )}
      <button type="submit" className="btn" disabled={trimite} data-testid="form-submit">
        {trimite ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
