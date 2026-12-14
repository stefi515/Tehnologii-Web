import { Link } from "react-router-dom";
import { ETICHETE_CONDITIE, formatPret } from "../constants.js";
import { imageUrl } from "../api.js";
import NoPhoto from "./NoPhoto.jsx";
import styles from "./ProdusCard.module.css";

export default function ProdusCard({ produs, onToggle, onDelete }) {
  return (
    <li
      className={
        !produs.inStoc ? `${styles.card} ${styles.outOfStock}` : styles.card
      }
      data-testid="item"
      data-id={produs.id}
    >
      <div className={styles.imageContainer}>
        {produs.imagine ? (
          <img src={imageUrl(produs.imagine)} alt={produs.titlu} className={styles.image} />
        ) : (
          <NoPhoto />
        )}
        <span className={`badge badge-${produs.conditie} ${styles.badgePos}`}>
          {ETICHETE_CONDITIE[produs.conditie] || produs.conditie}
        </span>
      </div>

      <div className={styles.details}>
        <Link
          to={`/produse/${produs.id}`}
          className={styles.title}
          data-testid="item-link"
        >
          {produs.titlu}
        </Link>

        {produs.categorie_nume && (
          <span className={styles.categorie}>{produs.categorie_nume}</span>
        )}

        <span className={styles.price}>{formatPret(produs.pret)}</span>

        <label className={styles.stockControl}>
          <input
            type="checkbox"
            checked={produs.inStoc}
            onChange={() => onToggle(produs.id)}
            aria-label={`Toggle stock for ${produs.titlu}`}
            data-testid="item-toggle"
          />
          <span className={produs.inStoc ? styles.inStockText : styles.outOfStockText}>
            {produs.inStoc ? "In Stock" : "Out of Stock"}
          </span>
        </label>

        <button
          className="btn-danger"
          onClick={() => onDelete(produs.id)}
          aria-label={`Delete ${produs.titlu}`}
          data-testid="item-delete"
        >
          Delete
        </button>
      </div>
    </li>
  );
}