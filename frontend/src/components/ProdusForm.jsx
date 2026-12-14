import { useRef, useState } from "react";
import { CONDITII } from "../constants.js";
import { imageUrl, uploadImagine } from "../api.js";
import styles from "./ProdusForm.module.css";

const TITLU_MAX = 100;
const PRET_MAX = 1000000;
const POZA_MAX = 5 * 1024 * 1024;
const TIPURI_POZA = ["image/jpeg", "image/png", "image/webp"];

// Produsele noi intră în stoc, ca până acum; restul câmpurilor sunt opționale
const GOL = {
  titlu: "",
  conditie: "new",
  categorie_id: null,
  inStoc: true,
  brand: "",
  pret: "",
  imagine: null,
  descriere: "",
  specificatii: "",
};

// Folosit și la adăugare (pagina cu anunțurile), și la editare (pagina de detaliu).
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
  const [brand, setBrand] = useState(initial.brand ?? "");
  const [pret, setPret] = useState(initial.pret ?? "");
  const [imagine, setImagine] = useState(initial.imagine ?? null);
  const [descriere, setDescriere] = useState(initial.descriere ?? "");
  const [specificatii, setSpecificatii] = useState(initial.specificatii ?? "");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);
  const [incarca, setIncarca] = useState(false);
  // Inputul de fișier nu poate fi controlat (React nu îi poate seta valoarea), deci stă în afara
  // formularului; în formular sunt doar câmpuri controlate, iar butonul „Upload photo” îl deschide
  const fisierRef = useRef(null);

  function valideaza() {
    const t = titlu.trim();
    if (t === "") return "Product title is required.";
    if (t.length > TITLU_MAX) return `Title must be at most ${TITLU_MAX} characters.`;
    if (pret !== "") {
      const p = Number(pret);
      if (!Number.isFinite(p) || p < 0 || p > PRET_MAX) {
        return "Price must be a number between 0 and 1,000,000.";
      }
    }
    return "";
  }

  function reset() {
    setTitlu(GOL.titlu);
    setConditie(GOL.conditie);
    setCategorieId(GOL.categorie_id);
    setInStoc(GOL.inStoc);
    setBrand(GOL.brand);
    setPret(GOL.pret);
    setImagine(GOL.imagine);
    setDescriere(GOL.descriere);
    setSpecificatii(GOL.specificatii);
  }

  // Poza se încarcă imediat ce e aleasă; formularul trimite apoi doar adresa ei
  async function handleFisier(e) {
    const fisier = e.target.files?.[0];
    e.target.value = ""; // aceeași poză poate fi aleasă din nou
    if (!fisier) return;

    if (!TIPURI_POZA.includes(fisier.type)) {
      setEroare("The photo must be a JPG, PNG or WEBP image.");
      return;
    }
    if (fisier.size > POZA_MAX) {
      setEroare("The photo must be at most 5 MB.");
      return;
    }

    setEroare("");
    setIncarca(true);
    try {
      setImagine(await uploadImagine(fisier));
    } catch (err) {
      setEroare(err.message);
    } finally {
      setIncarca(false);
    }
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
        brand: brand.trim(),
        pret: pret === "" ? null : Number(pret),
        imagine,
        descriere: descriere.trim(),
        specificatii: specificatii.trim(),
      });
      if (resetDupaSalvare) reset();
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <>
      <form
        className={vertical ? `${styles.form} ${styles.vertical}` : styles.form}
        onSubmit={handleSubmit}
        noValidate
        data-testid="form"
      >
        <label className={styles.wide}>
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
          Brand
          <input
            type="text"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="e.g. Canon"
            maxLength={100}
          />
        </label>
        <label>
          Price (RON)
          <input
            type="number"
            min="0"
            step="1"
            value={pret}
            onChange={(e) => setPret(e.target.value)}
            placeholder="Leave empty for “on request”"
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

        <div className={`${styles.photoField} ${styles.wide}`}>
          <span className={styles.fieldLabel}>Photo</span>
          <div className={styles.photoRow}>
            {imagine ? (
              <img src={imageUrl(imagine)} alt="Selected" className={styles.preview} />
            ) : (
              <div className={styles.previewEmpty}>No photo</div>
            )}
            <button
              type="button"
              className={styles.fileButton}
              onClick={() => fisierRef.current?.click()}
              disabled={incarca}
            >
              {incarca ? "Uploading..." : imagine ? "Change photo" : "Upload photo"}
            </button>
            {imagine && !incarca && (
              <button type="button" className={styles.linkButton} onClick={() => setImagine(null)}>
                Remove
              </button>
            )}
          </div>
        </div>

        <label className={styles.wide}>
          Description
          <textarea
            value={descriere}
            onChange={(e) => setDescriere(e.target.value)}
            placeholder="Condition details, what is included, why you are selling..."
            maxLength={2000}
            rows={3}
          />
        </label>
        <label className={styles.wide}>
          Specs
          <textarea
            value={specificatii}
            onChange={(e) => setSpecificatii(e.target.value)}
            placeholder={"One per line, e.g.\n24 MP APS-C sensor\n4K video"}
            maxLength={2000}
            rows={3}
          />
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
        <button
          type="submit"
          className={`btn ${styles.submit}`}
          disabled={trimite || incarca}
          data-testid="form-submit"
        >
          {trimite ? "Saving..." : submitLabel}
        </button>
      </form>
      <input
        ref={fisierRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFisier}
        hidden
      />
    </>
  );
}
