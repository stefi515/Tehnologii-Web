import fs from "node:fs";
import path from "node:path";

// Pozele încărcate stau pe disc; în Docker, folderul e un volum (uploads),
// deci rămân și după docker compose down / up, la fel ca baza de date
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Șterge de pe disc o poză încărcată, când produsul e șters sau primește altă poză
export async function stergePoza(imagine) {
  if (typeof imagine !== "string" || !imagine.startsWith("/uploads/")) return;
  const fisier = path.join(UPLOAD_DIR, path.basename(imagine));
  await fs.promises.unlink(fisier).catch(() => {});
}
