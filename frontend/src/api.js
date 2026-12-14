// Toate cererile HTTP stau aici; componentele nu apelează fetch direct.
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

// Token-ul stă în localStorage, pentru simplitate (vezi README, Stage 11)
const TOKEN_KEY = "photogear_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// AuthProvider înregistrează aici o funcție de ieșire din cont, pentru 401
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

// Funcție comună: trimite JSON, adaugă token-ul și aruncă eroare dacă răspunsul nu este 2xx
async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    // API-ul propriu răspunde cu { error: "..." }
    const body = await res.json().catch(() => ({}));
    // Token expirat sau invalid pe o rută protejată: ieșire din cont
    if (res.status === 401 && token && !path.startsWith("/auth/")) {
      onUnauthorized();
    }
    throw new Error(body.error || `Eroare server: ${res.status}`);
  }

  // 204 No Content nu are corp
  return res.status === 204 ? null : res.json();
}

// Pozele încărcate stau pe backend (/uploads/...); cele din public/img și linkurile https rămân la fel
export function imageUrl(imagine) {
  if (!imagine) return null;
  return imagine.startsWith("/uploads/") ? `${API_URL}${imagine}` : imagine;
}

// Încărcarea unei poze: FormData, fără Content-Type JSON (browserul pune singur antetul potrivit)
export async function uploadImagine(fisier) {
  const date = new FormData();
  date.append("imagine", fisier);
  const token = getToken();
  const res = await fetch(`${API_URL}/upload`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: date,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized();
    throw new Error(body.error || `Eroare server: ${res.status}`);
  }
  return body.url;
}

// Autentificare
export function login(email, parola) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, parola }),
  });
}

export function register(nume, email, parola) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ nume, email, parola }),
  });
}

export function fetchMe() {
  return request("/auth/me");
}

// Produse și categorii: la fel ca în Etapa 10

export function fetchProduse() {
  return request("/produse");
}

export function fetchProdus(id) {
  return request(`/produse/${id}`);
}

export function createProdus(produs) {
  return request("/produse", { method: "POST", body: JSON.stringify(produs) });
}

export function updateProdus(id, changes) {
  return request(`/produse/${id}`, { method: "PATCH", body: JSON.stringify(changes) });
}

export function deleteProdus(id) {
  return request(`/produse/${id}`, { method: "DELETE" });
}

export function fetchCategorii() {
  return request("/categorii");
}

// Magazinul public: produsele tuturor vânzătorilor, fără token
export function fetchShop() {
  return request("/shop");
}

export function fetchShopProdus(id) {
  return request(`/shop/${id}`);
}

// Comenzile din coș (cer token)
export function createComanda(comanda) {
  return request("/comenzi", { method: "POST", body: JSON.stringify(comanda) });
}

export function fetchComenzi() {
  return request("/comenzi");
}
