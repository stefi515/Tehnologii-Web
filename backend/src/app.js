import express from "express";
import cors from "cors";
import produseRouter from "./routes/produse.js";
import categoriiRouter from "./routes/categorii.js";
import authRouter from "./routes/auth.js";
import shopRouter from "./routes/shop.js";
import uploadRouter from "./routes/upload.js";
import comenziRouter from "./routes/comenzi.js";
import { UPLOAD_DIR } from "./uploads.js";
import { requireAuth } from "./middleware/auth.js";

const app = express();

// CORS: permite cererile din frontend (:5173) către backend (:3001)
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));

// Transformă corpul JSON al cererii în req.body
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRouter);

// Tot ce e sub /produse cere un token valid
app.use("/produse", requireAuth, produseRouter);
app.use("/categorii", categoriiRouter);

// Magazinul public (doar citire), fără token
app.use("/shop", shopRouter);

// Pozele încărcate de vânzători: încărcarea cere token, afișarea e publică
app.use("/upload", requireAuth, uploadRouter);
app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "7d", index: false }));

// Comenzile: doar pentru utilizatorii autentificați
app.use("/comenzi", requireAuth, comenziRouter);

// Rută necunoscută
app.use((req, res) => {
  res.status(404).json({ error: "Ruta nu există" });
});

// Tratare centralizată a erorilor (Express 5 trimite aici și erorile async)
app.use((err, req, res, next) => {
  // Cheie străină invalidă, de exemplu categorie_id inexistent
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({ error: "Categoria nu există" });
  }

  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? "Eroare internă" : err.message });
});

export default app;
