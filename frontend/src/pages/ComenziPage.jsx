import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchComenzi, imageUrl } from "../api.js";
import { formatPret } from "../constants.js";
import NoPhoto from "../components/NoPhoto.jsx";
import styles from "./ComenziPage.module.css";

// Comenzile plasate de utilizatorul autentificat
export default function ComenziPage() {
  const [comenzi, setComenzi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetchComenzi()
      .then((date) => {
        if (!ignore) setComenzi(date);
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

  return (
    <section className="panel">
      <h2>My Orders</h2>

      {loading && <p className="info">Loading your orders...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && comenzi.length === 0 && (
        <p className="empty">
          You have not placed any orders yet. <Link to="/shop">Browse the shop</Link>
        </p>
      )}

      <ul className={styles.orders}>
        {comenzi.map((c) => (
          <li key={c.id} className={styles.order}>
            <div className={styles.orderHeader}>
              <div>
                <strong>Order #{c.id}</strong>
                <span className={styles.date}>
                  {new Date(c.created_at).toLocaleString("en-GB", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </div>
              <span className={styles.total}>{formatPret(c.total)}</span>
            </div>

            <ul className={styles.items}>
              {c.produse.map((p) => (
                <li key={p.rand} className={styles.item}>
                  <div className={styles.thumb}>
                    {p.imagine ? <img src={imageUrl(p.imagine)} alt={p.titlu} /> : <NoPhoto compact />}
                  </div>
                  {p.id ? (
                    <Link to={`/shop/${p.id}`}>{p.titlu}</Link>
                  ) : (
                    <span>{p.titlu}</span>
                  )}
                  <span className={styles.price}>{formatPret(p.pret)}</span>
                </li>
              ))}
            </ul>

            <p className={styles.delivery}>
              Delivery to {c.nume}, {c.adresa} · {c.telefon}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
