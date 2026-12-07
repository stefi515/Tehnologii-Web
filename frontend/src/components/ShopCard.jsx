import { Link } from "react-router-dom";
import { ETICHETE_CONDITIE } from "../constants.js";
import styles from "./ShopCard.module.css";

// Cardul din magazinul public: doar afișare, fără butoane de modificare.
// Are data-testid-uri proprii (shop-item), ca să nu se confunde cu lista vânzătorului (item).
export default function ShopCard({ produs }) {
  return (
    <li
      className={!produs.inStoc ? `${styles.card} ${styles.soldOut}` : styles.card}
      data-testid="shop-item"
    >
      <div className={styles.imageContainer}>
        {produs.imagine ? (
          <img src={produs.imagine} alt={produs.titlu} className={styles.image} />
        ) : (
          <div className={styles.noImage}>No photo</div>
        )}
        <span className={`badge badge-${produs.conditie} ${styles.badgePos}`}>
          {ETICHETE_CONDITIE[produs.conditie] || produs.conditie}
        </span>
      </div>

      <div className={styles.details}>
        <Link
          to={`/shop/${produs.id}`}
          className={styles.title}
          data-testid="shop-item-link"
        >
          {produs.titlu}
        </Link>

        {produs.categorie_nume && (
          <span className={styles.categorie}>{produs.categorie_nume}</span>
        )}

        <div className={styles.bottom}>
          <span className={styles.price}>
            {produs.pret != null ? `${produs.pret} RON` : "Price on request"}
          </span>
          <span className={produs.inStoc ? styles.inStock : styles.outOfStock}>
            {produs.inStoc ? "In Stock" : "Sold Out"}
          </span>
        </div>

        <span className={styles.seller}>Sold by {produs.vanzator}</span>
      </div>
    </li>
  );
}
