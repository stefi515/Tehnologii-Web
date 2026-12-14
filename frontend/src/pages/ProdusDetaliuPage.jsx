import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ProdusForm from "../components/ProdusForm.jsx";
import { deleteProdus, fetchCategorii, fetchProdus, updateProdus } from "../api.js";
import { ETICHETE_CONDITIE, formatPret, listaSpecificatii } from "../constants.js";
import { imageUrl } from "../api.js";
import NoPhoto from "../components/NoPhoto.jsx";
import styles from "./ProdusDetaliuPage.module.css";

export default function ProdusDetaliuPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [produs, setProdus] = useState(null);
  const [categorii, setCategorii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editare, setEditare] = useState(false);

  useEffect(() => {
    let ignore = false;
    Promise.all([fetchProdus(id), fetchCategorii()])
      .then(([dateProdus, dateCategorii]) => {
        if (!ignore) {
          setProdus(dateProdus);
          setCategorii(dateCategorii);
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

  // „Modifică” din CRUD
  async function handleSave(modificari) {
    const actualizat = await updateProdus(produs.id, modificari);
    setProdus(actualizat);
    setEditare(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${produs.titlu}"?`)) return;
    try {
      await deleteProdus(produs.id);
      navigate("/"); // înapoi la catalog după ștergere
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Loading product...
      </p>
    );
  }

  if (error && !produs) {
    return (
      <section className="panel">
        <p className="error" data-testid="error">
          Could not load product: {error}
        </p>
        <Link to="/">Back to my listings</Link>
      </section>
    );
  }

  return (
    <section className={`panel ${styles.detail}`} data-testid="detail">
      <Link to="/" className={styles.back}>
        ← Back to my listings
      </Link>

      <div className={styles.content}>
        <div className={styles.imageWrap}>
          {produs.imagine ? (
            <img
              src={imageUrl(produs.imagine)}
              alt={produs.titlu}
              className={styles.heroImage}
            />
          ) : (
            <NoPhoto className={styles.heroImage} />
          )}
        </div>

        <div className={styles.info}>
          {editare ? (
            <>
              <h2>Edit Equipment</h2>
              <ProdusForm
                categorii={categorii}
                initial={produs}
                onSubmit={handleSave}
                submitLabel="Save"
                resetDupaSalvare={false}
                arataStatus
                vertical
              />
              <button className={styles.cancel} onClick={() => setEditare(false)}>
                Cancel
              </button>
            </>
          ) : (
            <>
              <h2
                className={!produs.inStoc ? styles.unavailable : undefined}
                data-testid="detail-title"
              >
                {produs.titlu}
              </h2>

              {produs.descriere && (
                <p className={styles.description}>{produs.descriere}</p>
              )}

              <dl className={styles.fields}>
                {produs.brand && (
                  <>
                    <dt>Brand</dt>
                    <dd>{produs.brand}</dd>
                  </>
                )}

                <dt>Price</dt>
                <dd className={styles.price}>{formatPret(produs.pret)}</dd>

                <dt>Category</dt>
                <dd>{produs.categorie_nume ?? "No category"}</dd>

                <dt>Condition</dt>
                <dd>
                  <span className={`badge badge-${produs.conditie}`}>
                    {ETICHETE_CONDITIE[produs.conditie] || produs.conditie}
                  </span>
                </dd>

                <dt>Availability</dt>
                <dd>{produs.inStoc ? "In Stock" : "Out of Stock"}</dd>

                {produs.specificatii && (
                  <>
                    <dt>Specs</dt>
                    <dd>
                      <ul className={styles.specs}>
                        {listaSpecificatii(produs.specificatii).map((spec) => (
                          <li key={spec}>{spec}</li>
                        ))}
                      </ul>
                    </dd>
                  </>
                )}

                <dt>Added on</dt>
                <dd>{new Date(produs.created_at).toLocaleString("en-GB")}</dd>

                <dt>ID</dt>
                <dd>{produs.id}</dd>
              </dl>

              {error && (
                <p className="error" data-testid="error">
                  {error}
                </p>
              )}

              <div className={styles.actions}>
                <button
                  className="btn"
                  onClick={() => setEditare(true)}
                  data-testid="detail-edit"
                >
                  Edit
                </button>
                <button
                  className="btn-danger"
                  onClick={handleDelete}
                  data-testid="detail-delete"
                >
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
