import { useEffect, useState } from "react";
import ShopCard from "../components/ShopCard.jsx";
import { fetchCategorii, fetchShop } from "../api.js";
import { CONDITII } from "../constants.js";
import styles from "./ShopPage.module.css";

const SORTARI = [
  { value: "recomandate", label: "Recommended" },
  { value: "noi", label: "Newest first" },
  { value: "pret-asc", label: "Price: low to high" },
  { value: "pret-desc", label: "Price: high to low" },
  { value: "nume", label: "Name: A to Z" },
];

// Produsele fără preț ajung la final, indiferent de ordine
function comparaPret(a, b, semn) {
  if (a.pret == null) return 1;
  if (b.pret == null) return -1;
  return semn * (a.pret - b.pret);
}

// Pagina publică a magazinului: produsele tuturor vânzătorilor, fără cont.
// Filtrarea și sortarea se fac în browser: lista e mică și vine o singură dată.
export default function ShopPage() {
  const [produse, setProduse] = useState([]);
  const [categorii, setCategorii] = useState([]);
  const [search, setSearch] = useState("");
  const [categorie, setCategorie] = useState("");
  const [conditie, setConditie] = useState("");
  const [pretMin, setPretMin] = useState("");
  const [pretMax, setPretMax] = useState("");
  const [doarInStoc, setDoarInStoc] = useState(false);
  const [sortare, setSortare] = useState("recomandate");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    Promise.all([fetchShop(), fetchCategorii()])
      .then(([dateProduse, dateCategorii]) => {
        if (!ignore) {
          setProduse(dateProduse);
          setCategorii(dateCategorii);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const query = search.trim().toLowerCase();
  const min = pretMin === "" ? null : Number(pretMin);
  const max = pretMax === "" ? null : Number(pretMax);

  const produseFiltrate = produse
    .filter((p) =>
      query
        ? [p.titlu, p.brand, p.conditie, p.descriere, p.categorie_nume, p.vanzator]
            .filter(Boolean)
            .some((camp) => camp.toLowerCase().includes(query))
        : true
    )
    .filter((p) => !categorie || p.categorie_nume === categorie)
    .filter((p) => !conditie || p.conditie === conditie)
    .filter((p) => !doarInStoc || p.inStoc)
    .filter((p) => min === null || (p.pret != null && p.pret >= min))
    .filter((p) => max === null || (p.pret != null && p.pret <= max));

  const produseSortate = [...produseFiltrate].sort((a, b) => {
    if (sortare === "pret-asc") return comparaPret(a, b, 1);
    if (sortare === "pret-desc") return comparaPret(a, b, -1);
    if (sortare === "nume") return a.titlu.localeCompare(b.titlu);
    if (sortare === "noi") return new Date(b.created_at) - new Date(a.created_at) || b.id - a.id;
    return 0; // „recomandate”: ordinea de la server (în stoc, apoi cele mai noi)
  });

  const vanzatori = new Set(produse.map((p) => p.vanzator)).size;
  const filtreActive = query || categorie || conditie || pretMin || pretMax || doarInStoc;
  const numarInCategorie = (nume) => produse.filter((p) => p.categorie_nume === nume).length;

  function resetFiltre() {
    setSearch("");
    setCategorie("");
    setConditie("");
    setPretMin("");
    setPretMax("");
    setDoarInStoc(false);
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>Photography marketplace</p>
        <h1>Gear for every shot</h1>
        <p className={styles.lead}>
          Cameras, lenses, lighting and film classics from photographers like you.
          New, used and open-box, checked by their sellers.
        </p>
        <div className={styles.stats}>
          <span>
            <strong>{produse.length}</strong> products
          </span>
          <span>
            <strong>{vanzatori}</strong> sellers
          </span>
          <span>
            <strong>{categorii.length}</strong> categories
          </span>
        </div>
      </section>

      <nav className={styles.chips} aria-label="Categories">
        <button
          className={!categorie ? `${styles.chip} ${styles.chipActive}` : styles.chip}
          onClick={() => setCategorie("")}
        >
          All <span>{produse.length}</span>
        </button>
        {categorii.map((c) => (
          <button
            key={c.id}
            className={categorie === c.nume ? `${styles.chip} ${styles.chipActive}` : styles.chip}
            onClick={() => setCategorie(categorie === c.nume ? "" : c.nume)}
          >
            {c.nume} <span>{numarInCategorie(c.nume)}</span>
          </button>
        ))}
      </nav>

      <section className="panel">
        <div className={styles.header}>
          <div>
            <h2>Shop</h2>
            <p className={styles.summary}>
              Showing {produseSortate.length} of {produse.length} products
            </p>
          </div>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search the shop..."
            aria-label="Search the shop"
            className={styles.search}
          />
        </div>

        <div className={styles.filters}>
          <label>
            Condition
            <select value={conditie} onChange={(e) => setConditie(e.target.value)}>
              <option value="">Any</option>
              {CONDITII.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Min price
            <input
              type="number"
              min="0"
              value={pretMin}
              onChange={(e) => setPretMin(e.target.value)}
              placeholder="0"
            />
          </label>
          <label>
            Max price
            <input
              type="number"
              min="0"
              value={pretMax}
              onChange={(e) => setPretMax(e.target.value)}
              placeholder="Any"
            />
          </label>
          <label>
            Sort by
            <select value={sortare} onChange={(e) => setSortare(e.target.value)}>
              {SORTARI.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={doarInStoc}
              onChange={(e) => setDoarInStoc(e.target.checked)}
            />
            In stock only
          </label>
          {filtreActive && (
            <button className={styles.reset} onClick={resetFiltre}>
              Clear filters
            </button>
          )}
        </div>

        {loading && <p className="info">Loading the shop...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !error && produseSortate.length === 0 && (
          <p className="empty">No products match these filters.</p>
        )}

        {!loading && produseSortate.length > 0 && (
          <ul className={styles.grid}>
            {produseSortate.map((p) => (
              <ShopCard key={p.id} produs={p} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
