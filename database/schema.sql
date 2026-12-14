-- Schema PhotoGear Store (Etapa 10, cu utilizatorii din Etapa 11 și comenzile din versiunea finală)
-- Rulează automat la prima pornire a containerului de MariaDB
-- (montat în /docker-entrypoint-initdb.d prin docker-compose.yml)

-- Fără această linie, diacriticele și simbolurile (·, –, °) se pot salva greșit
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS photogear
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE photogear;

DROP TABLE IF EXISTS comenzi_produse;
DROP TABLE IF EXISTS comenzi;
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

-- Comenzile din coș: cine a cumpărat, unde se livrează și totalul calculat pe server
CREATE TABLE comenzi (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  nume VARCHAR(100) NOT NULL,
  telefon VARCHAR(20) NOT NULL,
  adresa VARCHAR(255) NOT NULL,
  total DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_comenzi_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  INDEX idx_comenzi_user (user_id)
);

-- Produsele unei comenzi; titlul și prețul se copiază, ca istoricul să rămână corect
-- chiar dacă vânzătorul modifică sau șterge produsul mai târziu
CREATE TABLE comenzi_produse (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  comanda_id INT UNSIGNED NOT NULL,
  produs_id INT UNSIGNED NULL,
  titlu VARCHAR(100) NOT NULL,
  pret DECIMAL(10, 2) NOT NULL,
  CONSTRAINT fk_cp_comanda
    FOREIGN KEY (comanda_id) REFERENCES comenzi (id) ON DELETE CASCADE,
  CONSTRAINT fk_cp_produs
    FOREIGN KEY (produs_id) REFERENCES produse (id) ON DELETE SET NULL
);

-- Date inițiale
INSERT INTO categorii (nume) VALUES
  ('Cameras'), ('Lenses'), ('Accessories'), ('Lighting'), ('Tripods'), ('Film & Instant');

-- Utilizatori demo, parola pentru toți: parola123 (hash bcrypt, cost 10)
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Ana Demo', 'ana@photogear.local',
   '$2b$10$/3xSGGyG9df2OQkeRyPueOX01NWqUxF/WJAaiJoM8lJv58aoFxGb.'),
  (2, 'Bogdan Demo', 'bogdan@photogear.local',
   '$2b$10$/3xSGGyG9df2OQkeRyPueOX01NWqUxF/WJAaiJoM8lJv58aoFxGb.'),
  (3, 'Carmen Demo', 'carmen@photogear.local',
   '$2b$10$/3xSGGyG9df2OQkeRyPueOX01NWqUxF/WJAaiJoM8lJv58aoFxGb.');

-- Produse diferite pentru fiecare utilizator, ca separarea datelor să se vadă
-- Ana (user 1): produsele 1-3; Bogdan (user 2): produsele 4-6 (id-urile folosite la verificările din Etapa 11)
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
  (1, 5, 'Astrophotography tripod', TRUE, 'open-box', 'K&F Concept', 390,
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
  (2, 3, 'Lens cleaning kit', TRUE, 'new', 'VSGO', 75, NULL,
   'Everything you need to keep lenses and sensors spotless: air blower, lens pen, microfiber cloths and cleaning fluid.',
   'Air blower · Lens pen · 5 microfiber cloths · 30 ml cleaning fluid · Travel pouch'),

  -- Produsele adăugate pentru versiunea finală (poze gratuite de pe Pexels)
  (1, 6, 'Canon AE-1 Program', TRUE, 'used', 'Canon', 1100,
   '/img/canon-ae1-program.jpg',
   'Iconic 35mm film SLR in fully working condition, light seals replaced. A classic first film camera with a bright viewfinder.',
   '35mm film · Canon FD mount · Shutter 1/1000 s · Program AE mode · Takes one 4LR44 battery'),
  (2, 6, 'Canon FD SLR + 50mm f/1.8', TRUE, 'used', 'Canon', 780,
   '/img/canon-fd-slr.jpg',
   'Silver Canon FD-mount film SLR with the sharp FD 50mm f/1.8 lens. Tested with a roll of Portra, meter works well.',
   '35mm film · FD 50mm f/1.8 lens · Aperture-priority AE · Hot shoe · Lens caps included'),
  (3, 6, 'Nikon FG Film Bundle', TRUE, 'used', 'Nikon', 1690,
   '/img/nikon-fg-bundle.jpg',
   'Complete film kit: Nikon FG body, two Nikkor lenses, a speedlight flash and a vintage strap. Ready to shoot.',
   'Nikon FG body · Nikkor 50mm f/1.8 · Nikkor 135mm f/3.5 · Speedlight flash · Strap'),
  (3, 6, 'Nikon AF Film SLR + 35-70mm', FALSE, 'used', 'Nikon', 450,
   '/img/nikon-af-film-slr.jpg',
   'Lightweight autofocus film SLR with the AF Nikkor 35-70mm zoom. Perfect for beginners who want to try film.',
   '35mm film · AF Nikkor 35-70mm f/3.3-4.5 · Built-in flash · Auto film advance'),
  (1, 6, 'Polaroid Now Gen 2', TRUE, 'new', 'Polaroid', 690,
   '/img/polaroid-now.jpg',
   'Instant analog camera with autofocus and double exposure mode. Prints real Polaroid photos in seconds.',
   'i-Type & 600 film · 2-lens autofocus · Self-timer · Double exposure · USB-C rechargeable'),
  (3, 6, 'Fujifilm Instax Mini 12', TRUE, 'new', 'Fujifilm', 420,
   '/img/instax-mini-12.jpg',
   'Fun, easy instant camera with automatic exposure and a close-up mode for selfies. Sealed box.',
   'Instax Mini film · Auto exposure · Close-up mode · Parallax correction · 2× AA batteries'),
  (2, 1, 'Canon EOS 2000D + 18-55mm', TRUE, 'open-box', 'Canon', 2190,
   '/img/canon-eos-2000d.jpg',
   'Open-box DSLR kit, used only for a test shoot. Simple controls and great image quality for beginners.',
   '24.1 MP APS-C CMOS · EF-S 18-55mm kit lens · Full HD video · Wi-Fi & NFC · 9-point AF'),
  (3, 1, 'Canon EOS 80D Body', TRUE, 'used', 'Canon', 2650,
   '/img/canon-eos-80d.jpg',
   'Enthusiast DSLR with fast Dual Pixel autofocus and a weather-sealed body. Around 18,000 shutter actuations.',
   '24.2 MP APS-C CMOS · 45-point all cross-type AF · 7 fps · Vari-angle touchscreen · Weather sealed'),
  (1, 2, 'Canon EF 24-70mm f/2.8L II USM', TRUE, 'used', 'Canon', 4200,
   '/img/canon-24-70.jpg',
   'Professional standard zoom, the workhorse lens for weddings and events. Sharp from corner to corner, no scratches.',
   '24-70mm · Constant f/2.8 · L-series · Ring USM autofocus · 82 mm filter thread'),
  (3, 2, 'Sigma 30mm f/1.4 DC DN', TRUE, 'new', 'Sigma', 1390,
   '/img/sigma-30mm.jpg',
   'Bright, compact prime for APS-C mirrorless cameras. Beautiful background blur and great in low light.',
   '30mm · f/1.4 · Sony E mount · Stepping motor AF · 265 g'),
  (2, 2, 'Sony FE 50mm f/1.8', TRUE, 'open-box', 'Sony', 950,
   '/img/sony-fe-50mm.jpg',
   'Affordable full-frame portrait lens with a wide aperture. Open box, includes front and rear caps.',
   '50mm · f/1.8 · Sony FE mount · 7 aperture blades · 186 g'),
  (1, 3, 'Lexar Professional 64GB SDXC', TRUE, 'new', 'Lexar', 85,
   '/img/lexar-64gb.jpg',
   'Fast and reliable UHS-I memory card for photos and Full HD video. Sealed package.',
   '64 GB · UHS-I U3 · V30 · Up to 95 MB/s read · 633x'),
  (3, 3, 'Lexar Professional 128GB SDXC', TRUE, 'new', 'Lexar', 190,
   '/img/lexar-128gb.jpg',
   'High-capacity card for 4K video and long RAW bursts.',
   '128 GB · UHS-II U3 · V60 · Up to 160 MB/s read · 1066x'),
  (2, 4, 'Godox Studio Flash Kit (2 softboxes)', TRUE, 'used', 'Godox', 2300,
   '/img/godox-studio-kit.jpg',
   'Two studio strobes with large softboxes and stands. Ideal for portraits and product photography at home.',
   '2× 400 Ws strobes · 2× 60×90 cm softboxes · 2× light stands · 2.4 GHz wireless trigger'),
  (1, 4, 'Studio Lighting Starter Kit', TRUE, 'open-box', 'Neewer', 980,
   '/img/studio-light-stands.jpg',
   'Continuous LED lights with stands and a strip softbox. Easy setup for video calls, streaming and portraits.',
   '2× LED panels (3200-5600 K) · Strip softbox · 2× 2 m stands · Carry bag'),
  (2, 5, 'Manfrotto 190X Aluminium Tripod', TRUE, 'used', 'Manfrotto', 650,
   '/img/manfrotto-190x.jpg',
   'Rock-solid tripod for landscapes and wildlife. The center column can be placed horizontally for macro shots.',
   'Max height 160 cm · Max load 7 kg · 4 sections · 90° center column · 2 kg'),
  (3, 5, 'Benro Travel Tripod', TRUE, 'new', 'Benro', 890,
   '/img/benro-travel-tripod.jpg',
   'Compact tripod that folds to 40 cm and fits in a backpack. Comes with a smooth ball head.',
   'Folded 40 cm · Max height 155 cm · Max load 8 kg · Ball head · 1.4 kg');
