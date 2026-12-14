import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { createComanda, imageUrl } from "../api.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { useCart } from "../cart/CartContext.jsx";
import { formatPret } from "../constants.js";
import NoPhoto from "../components/NoPhoto.jsx";
import styles from "./CosPage.module.css";

// Coșul și finalizarea comenzii. Plata nu e reală: comanda se salvează în baza de date,
// iar produsele cumpărate ies din stoc.
export default function CosPage() {
  const { user } = useAuth();
  const { produse, scoate, goleste, total } = useCart();
  const location = useLocation();

  // null = încă necompletat: se propune numele contului (care poate sosi după primul render)
  const [numeIntrodus, setNume] = useState(null);
  const nume = numeIntrodus ?? user?.nume ?? "";
  const [telefon, setTelefon] = useState("");
  const [adresa, setAdresa] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);
  const [confirmare, setConfirmare] = useState(null);

  function valideaza() {
    if (nume.trim().length < 2) return "Please enter your full name.";
    if (!/^[0-9+() -]{6,20}$/.test(telefon.trim())) return "Please enter a valid phone number.";
    if (adresa.trim().length < 5) return "Please enter the delivery address.";
    return "";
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
      const comanda = await createComanda({
        produse: produse.map((p) => p.id),
        nume: nume.trim(),
        telefon: telefon.trim(),
        adresa: adresa.trim(),
      });
      setConfirmare(comanda);
      goleste();
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  if (confirmare) {
    return (
      <section className={`panel ${styles.done}`}>
        <h2>Thank you for your order!</h2>
        <p className="success">
          Order #{confirmare.id} was placed: {confirmare.produse} product
          {confirmare.produse === 1 ? "" : "s"}, total {formatPret(confirmare.total)}.
        </p>
        <p className="info">The sellers will contact you to arrange delivery and payment.</p>
        <div className={styles.doneActions}>
          <Link to="/comenzi" className="btn">
            See my orders
          </Link>
          <Link to="/shop" className="btn-secondary">
            Keep shopping
          </Link>
        </div>
      </section>
    );
  }

  if (produse.length === 0) {
    return (
      <section className="panel">
        <h2>Your Cart</h2>
        <p className="empty">Your cart is empty.</p>
        <p className={styles.center}>
          <Link to="/shop" className="btn">
            Browse the shop
          </Link>
        </p>
      </section>
    );
  }

  return (
    <div className={styles.layout}>
      <section className="panel">
        <h2>Your Cart</h2>
        <ul className={styles.list}>
          {produse.map((p) => (
            <li key={p.id} className={styles.item}>
              <div className={styles.thumb}>
                {p.imagine ? <img src={imageUrl(p.imagine)} alt={p.titlu} /> : <NoPhoto compact />}
              </div>
              <div className={styles.itemInfo}>
                <Link to={`/shop/${p.id}`} className={styles.itemTitle}>
                  {p.titlu}
                </Link>
                <span className={styles.seller}>Sold by {p.vanzator}</span>
              </div>
              <span className={styles.itemPrice}>{formatPret(p.pret)}</span>
              <button
                className={styles.remove}
                onClick={() => scoate(p.id)}
                aria-label={`Remove ${p.titlu} from cart`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </section>

      <aside className={`panel ${styles.summary}`}>
        <h2>Order Summary</h2>
        <dl className={styles.totals}>
          <dt>Products ({produse.length})</dt>
          <dd>{formatPret(total)}</dd>
          <dt>Delivery</dt>
          <dd>Arranged with the seller</dd>
          <dt className={styles.grand}>Total</dt>
          <dd className={styles.grand}>{formatPret(total)}</dd>
        </dl>

        {user ? (
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <label>
              Full name
              <input value={nume} onChange={(e) => setNume(e.target.value)} maxLength={100} />
            </label>
            <label>
              Phone
              <input
                type="tel"
                value={telefon}
                onChange={(e) => setTelefon(e.target.value)}
                placeholder="07xx xxx xxx"
                maxLength={20}
              />
            </label>
            <label>
              Delivery address
              <textarea
                value={adresa}
                onChange={(e) => setAdresa(e.target.value)}
                placeholder="Street, number, city"
                maxLength={255}
                rows={3}
              />
            </label>
            {eroare && <p className="error">{eroare}</p>}
            <button type="submit" className="btn" disabled={trimite}>
              {trimite ? "Placing order..." : "Place order"}
            </button>
          </form>
        ) : (
          <div className={styles.loginBox}>
            <p className="info">Log in to place your order. Your cart is saved.</p>
            <Link to="/login" state={{ from: location }} className="btn">
              Log in to checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
