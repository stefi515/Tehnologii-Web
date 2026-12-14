import { Link } from "react-router-dom";
import { ETICHETE_CONDITIE, formatPret } from "../constants.js";
import { imageUrl } from "../api.js";
import NoPhoto from "./NoPhoto.jsx";
import AddToCartButton from "./AddToCartButton.jsx";
import styles from "./ShopCard.module.css";

// Cardul din magazinul public: fără butoane de modificare, doar „Add to cart”.
// Are data-testid-uri proprii (shop-item), ca să nu se confunde cu lista vânzătorului (item).
export default function ShopCard({ produs }) {
  return (
    <li
      className={!produs.inStoc ? `${styles.card} ${styles.soldOut}` : styles.card}
      data-testid="shop-item"
    >
      <Link to={`/shop/${produs.id}`} className={styles.imageContainer} tabIndex={-1}>
        {produs.imagine ? (
          <img
            src={imageUrl(produs.imagine)}
            alt={produs.titlu}
            className={styles.image}
            loading="lazy"
          />
        ) : (
          <NoPhoto />
        )}
        <span className={`badge badge-${produs.conditie} ${styles.badgePos}`}>
          {ETICHETE_CONDITIE[produs.conditie] || produs.conditie}
        </span>
        {!produs.inStoc && <span className={styles.soldOutLabel}>Sold out</span>}
      </Link>

      <div className={styles.details}>
        <div className={styles.meta}>
          {produs.categorie_nume && (
            <span className={styles.categorie}>{produs.categorie_nume}</span>
          )}
          {produs.brand && <span className={styles.brand}>{produs.brand}</span>}
        </div>

        <Link
          to={`/shop/${produs.id}`}
          className={styles.title}
          data-testid="shop-item-link"
        >
          {produs.titlu}
        </Link>

        <span className={styles.seller}>Sold by {produs.vanzator}</span>

        <div className={styles.bottom}>
          <span className={styles.price}>{formatPret(produs.pret)}</span>
          <AddToCartButton produs={produs} className={styles.cartButton} />
        </div>
      </div>
    </li>
  );
}
