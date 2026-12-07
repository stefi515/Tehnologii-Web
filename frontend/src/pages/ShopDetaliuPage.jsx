import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchShopProdus } from "../api.js";
import { ETICHETE_CONDITIE } from "../constants.js";
import styles from "./ShopDetaliuPage.module.css";

// Detaliul public al unui produs din magazin: doar citire
export default function ShopDetaliuPage() {
  const { id } = useParams();
  const [produs, setProdus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetchShopProdus(id)
      .then((date) => {
        if (!ignore) {
          setProdus(date);
          setError(null);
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
  }, [id]);

  if (loading) return <p className="info">Loading product...</p>;

  if (error) {
    return (
      <section className="panel">
        <p className="error">Could not load product: {error}</p>
        <Link to="/shop">Back to the shop</Link>
      </section>
    );
  }

  return (
    <section className={`panel ${styles.detail}`}>
      <Link to="/shop" className={styles.back}>
        ← Back to the shop
      </Link>

      <div
        className={
          produs.imagine ? styles.content : `${styles.content} ${styles.noImage}`
        }
      >
        {produs.imagine && (
          <div className={styles.imageWrap}>
            <img src={produs.imagine} alt={produs.titlu} className={styles.heroImage} />
          </div>
        )}

        <div>
          <h2>{produs.titlu}</h2>

          {produs.descriere && <p className={styles.description}>{produs.descriere}</p>}

          <dl className={styles.fields}>
            <dt>Price</dt>
            <dd className={styles.price}>
              {produs.pret != null ? `${produs.pret} RON` : "Price on request"}
            </dd>

            {produs.brand && (
              <>
                <dt>Brand</dt>
                <dd>{produs.brand}</dd>
              </>
            )}

            <dt>Category</dt>
            <dd>{produs.categorie_nume ?? "No category"}</dd>

            <dt>Condition</dt>
            <dd>
              <span className={`badge badge-${produs.conditie}`}>
                {ETICHETE_CONDITIE[produs.conditie] || produs.conditie}
              </span>
            </dd>

            <dt>Availability</dt>
            <dd className={produs.inStoc ? styles.inStock : styles.outOfStock}>
              {produs.inStoc ? "In Stock" : "Sold Out"}
            </dd>

            {produs.specificatii && (
              <>
                <dt>Specs</dt>
                <dd>{produs.specificatii}</dd>
              </>
            )}

            <dt>Seller</dt>
            <dd>{produs.vanzator}</dd>

            <dt>Listed on</dt>
            <dd>{new Date(produs.created_at).toLocaleDateString("en-GB")}</dd>
          </dl>
        </div>
      </div>
    </section>
  );
}
