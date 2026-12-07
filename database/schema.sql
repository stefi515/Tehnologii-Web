-- Schema PhotoGear Store (Etapa 10, cu utilizatorii din Etapa 11)
-- Rulează automat la prima pornire a containerului de MariaDB
-- (montat în /docker-entrypoint-initdb.d prin docker-compose.yml)

-- Fără această linie, diacriticele și simbolurile (·, –, °) se pot salva greșit
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS photogear
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE photogear;

DROP TABLE IF EXISTS produse;
DROP TABLE IF EXISTS categorii;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE produse (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  categorie_id INT UNSIGNED NULL,
  titlu VARCHAR(100) NOT NULL,
  inStoc BOOLEAN NOT NULL DEFAULT FALSE,
  conditie ENUM('new', 'used', 'open-box') NOT NULL DEFAULT 'new',
  brand VARCHAR(100) NULL,
  pret DECIMAL(10, 2) NULL,
  imagine VARCHAR(255) NULL,
  descriere TEXT NULL,
  specificatii TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_produse_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_produse_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorii (id) ON DELETE SET NULL,
  INDEX idx_produse_user (user_id)
);

-- Date inițiale
INSERT INTO categorii (nume) VALUES ('Cameras'), ('Lenses'), ('Accessories');

-- Utilizatori demo, parola pentru amândoi: parola123 (hash bcrypt, cost 10)
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Ana Demo', 'ana@photogear.local',
   '$2b$10$/3xSGGyG9df2OQkeRyPueOX01NWqUxF/WJAaiJoM8lJv58aoFxGb.'),
  (2, 'Bogdan Demo', 'bogdan@photogear.local',
   '$2b$10$/3xSGGyG9df2OQkeRyPueOX01NWqUxF/WJAaiJoM8lJv58aoFxGb.');

-- Produse diferite pentru fiecare utilizator, ca separarea datelor să se vadă
-- Ana (user 1): produsele 1-3; Bogdan (user 2): produsele 4-6
INSERT INTO produse
  (user_id, categorie_id, titlu, inStoc, conditie, brand, pret, imagine, descriere, specificatii)
VALUES
  (1, 1, 'Canon EOS 1300D', TRUE, 'used', 'Canon', 1450,
   '/img/My first DSLR camera_ Canon EOS 1300D_.jpg',
   'Entry-level DSLR camera with EF-S 18-55mm kit lens, great for learning manual photography and astrophotography.',
   '18 MP APS-C CMOS · DIGIC 4+ · ISO 100–6400 · Full HD 1080p · Built-in Wi-Fi & NFC'),
  (1, 1, 'Kodak Charmera', TRUE, 'new', 'Kodak', 180,
   '/img/Kodak Charmera Keychain Digital Camera Blind Box.jpg',
   'Ultra-compact retro keychain digital camera for candid everyday shots with a nostalgic lo-fi look.',
   'Keychain form factor · microSD slot (up to 32GB) · USB-C charging · Retro color filters'),
  (1, 3, 'Astrophotography tripod', TRUE, 'open-box', 'K&F Concept', 390,
   '/img/astro.jpg',
   'Sturdy aluminum tripod designed for long-exposure night sky photography with minimal vibration.',
   'Max height 175 cm · 360° ball head · Quick-release plate · Max load 10 kg · Weight 1.4 kg'),
  (2, 1, 'Sony Alpha a7 III', FALSE, 'new', 'Sony', 7800,
   '/img/SmallRig L Bracket for Sony Alpha 7 III _ Alpha 7R III _ Alpha 9 Camera 2122.jpg',
   'Full-frame mirrorless camera offering outstanding low-light performance, fast autofocus, and 5-axis stabilization.',
   '24.2 MP Full-Frame BSI CMOS · 693-point AF · 10 fps burst · 4K HDR video · Dual SD slots'),
  (2, 2, '50mm Prime Lens', TRUE, 'used', 'Canon', 520,
   '/img/25+ Canon EF 50mm F_1_8 STM Prime Lens - Black for sale _ Updated Nov 2026.jpg',
   'Lightweight standard prime lens with a wide f/1.8 aperture for sharp portraits and smooth background blur.',
   '50mm focal length · f/1.8–f/22 aperture · STM stepping motor · EF mount · Weight 160 g'),
  (2, NULL, 'Lens cleaning kit', TRUE, 'new', NULL, NULL, NULL, NULL, NULL);
