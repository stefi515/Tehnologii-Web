import styles from "./NoPhoto.module.css";

// Înlocuiește poza la produsele care nu au una: o pictogramă de cameră, nu un spațiu gol.
// compact = doar fundalul și pictograma mică (în listele cu miniaturi)
export default function NoPhoto({ className = "", compact = false }) {
  const clase = [styles.noPhoto, compact ? styles.compact : "", className].join(" ");
  return (
    <div className={clase}>
      <svg viewBox="0 0 24 24" width={compact ? 20 : 40} height={compact ? 20 : 40} aria-hidden="true">
        <path
          fill="currentColor"
          d="M9 4 7.2 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.2L15 4H9Zm3 4.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z"
        />
      </svg>
      {!compact && <span>No photo</span>}
    </div>
  );
}
