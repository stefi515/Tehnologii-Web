import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { useCart } from "../cart/CartContext.jsx";
import styles from "./AddToCartButton.module.css";

// Butonul „Add to cart”: dezactivat pentru produsele vândute, fără preț sau ale vânzătorului însuși
export default function AddToCartButton({ produs, className = "", mare = false }) {
  const { user } = useAuth();
  const { adauga, inCos } = useCart();

  // magazinul trimite doar numele vânzătorului (fără id), deci comparația e după nume;
  // serverul verifică oricum la plasarea comenzii
  if (user && user.nume === produs.vanzator) {
    return <span className={`${styles.own} ${className}`}>Your listing</span>;
  }

  if (inCos(produs.id)) {
    return (
      <Link to="/cos" className={`btn-secondary ${styles.inCart} ${className}`}>
        In cart · View
      </Link>
    );
  }

  const indisponibil = !produs.inStoc || produs.pret == null;
  return (
    <button
      className={`${mare ? "btn" : "btn-secondary"} ${className}`}
      onClick={() => adauga(produs)}
      disabled={indisponibil}
    >
      {!produs.inStoc ? "Sold out" : produs.pret == null ? "Ask the seller" : "Add to cart"}
    </button>
  );
}
