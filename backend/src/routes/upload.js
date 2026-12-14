import crypto from "node:crypto";
import { Router } from "express";
import multer from "multer";
import { UPLOAD_DIR } from "../uploads.js";

const router = Router();

// Doar poze, maximum 5 MB; numele fișierului e generat de server, nu vine de la client
const TIPURI = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + TIPURI[file.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => cb(null, Boolean(TIPURI[file.mimetype])),
});

// POST /upload (câmpul „imagine” din FormData) → { url: "/uploads/<nume>.jpg" }
router.post("/", (req, res) => {
  upload.single("imagine")(req, res, (err) => {
    if (err) {
      const mesaj =
        err.code === "LIMIT_FILE_SIZE" ? "Poza are maximum 5 MB" : "Încărcarea a eșuat";
      return res.status(400).json({ error: mesaj });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Alege o poză JPG, PNG sau WEBP" });
    }
    res.status(201).json({ url: `/uploads/${req.file.filename}` });
  });
});

export default router;
