import { useEffect, useState } from "react";
import ShopCard from "../components/ShopCard.jsx";
import { fetchShop } from "../api.js";
import styles from "./ShopPage.module.css";

// Pagina publică a magazinului: produsele tuturor vânzătorilor, fără cont
export default function ShopPage() {
  const [produse, setProduse] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetchShop()
      .then((date) => {
        if (!ignore) setProduse(date);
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
  const produseFiltrate = query
    ? produse.filter((p) =>
        [p.titlu, p.brand, p.conditie, p.descriere, p.categorie_nume, p.vanzator]
          .filter(Boolean)
          .some((camp) => camp.toLowerCase().includes(query))
      )
    : produse;

  const vanzatori = new Set(produse.map((p) => p.vanzator)).size;

  return (
    <section className="panel">
      <div className={styles.header}>
        <div>
          <h2>Shop</h2>
          <p className={styles.summary}>
            {produse.length} products from {vanzatori} sellers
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

      {loading && <p className="info">Loading the shop...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && produseFiltrate.length === 0 && (
        <p className="empty">No products found.</p>
      )}

      {!loading && produseFiltrate.length > 0 && (
        <ul className={styles.grid}>
          {produseFiltrate.map((p) => (
            <ShopCard key={p.id} produs={p} />
          ))}
        </ul>
      )}
    </section>
  );
}
