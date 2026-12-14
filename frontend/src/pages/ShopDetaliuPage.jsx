import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchShopProdus, imageUrl } from "../api.js";
import { ETICHETE_CONDITIE, formatPret, listaSpecificatii } from "../constants.js";
import NoPhoto from "../components/NoPhoto.jsx";
import AddToCartButton from "../components/AddToCartButton.jsx";
import styles from "./ShopDetaliuPage.module.css";

// Detaliul public al unui produs din magazin: citire și adăugare în coș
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

  const specs = listaSpecificatii(produs.specificatii);

  return (
    <section className={`panel ${styles.detail}`}>
      <Link to="/shop" className={styles.back}>
        ← Back to the shop
      </Link>

      <div className={styles.content}>
        <div className={styles.imageWrap}>
          {produs.imagine ? (
            <img src={imageUrl(produs.imagine)} alt={produs.titlu} className={styles.heroImage} />
          ) : (
            <NoPhoto className={styles.heroImage} />
          )}
        </div>

        <div className={styles.info}>
          <div className={styles.tags}>
            <span className={`badge badge-${produs.conditie}`}>
              {ETICHETE_CONDITIE[produs.conditie] || produs.conditie}
            </span>
            {produs.categorie_nume && <span className={styles.tag}>{produs.categorie_nume}</span>}
            {produs.brand && <span className={styles.tag}>{produs.brand}</span>}
          </div>

          <h2>{produs.titlu}</h2>

          <div className={styles.buyBox}>
            <span className={styles.bigPrice}>{formatPret(produs.pret)}</span>
            <span className={produs.inStoc ? styles.inStock : styles.outOfStock}>
              {produs.inStoc ? "In Stock" : "Sold Out"}
            </span>
            <AddToCartButton produs={produs} mare className={styles.buyButton} />
          </div>

          {produs.descriere && <p className={styles.description}>{produs.descriere}</p>}

          {specs.length > 0 && (
            <>
              <h3 className={styles.subTitle}>Specifications</h3>
              <ul className={styles.specs}>
                {specs.map((spec) => (
                  <li key={spec}>{spec}</li>
                ))}
              </ul>
            </>
          )}

          <dl className={styles.fields}>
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
