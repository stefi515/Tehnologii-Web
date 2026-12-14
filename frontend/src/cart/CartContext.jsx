import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
const CHEIE = "photogear_cart";

function citesteCos() {
  try {
    const date = JSON.parse(localStorage.getItem(CHEIE));
    return Array.isArray(date) ? date : [];
  } catch {
    return [];
  }
}

// Coșul: produsele alese, păstrate în browser (localStorage), ca să rămână după refresh.
// Fiecare anunț e un produs unic (second-hand), deci nu există cantități.
export function CartProvider({ children }) {
  const [produse, setProduse] = useState(citesteCos);

  useEffect(() => {
    try {
      localStorage.setItem(CHEIE, JSON.stringify(produse));
    } catch {
      // stocarea poate lipsi (mod privat); coșul rămâne doar în memorie
    }
  }, [produse]);

  function adauga(produs) {
    setProduse((prev) =>
      prev.some((p) => p.id === produs.id)
        ? prev
        : [
            ...prev,
            {
              id: produs.id,
              titlu: produs.titlu,
              pret: produs.pret,
              imagine: produs.imagine,
              vanzator: produs.vanzator,
            },
          ]
    );
  }

  function scoate(id) {
    setProduse((prev) => prev.filter((p) => p.id !== id));
  }

  function goleste() {
    setProduse([]);
  }

  const inCos = (id) => produse.some((p) => p.id === id);
  const total = produse.reduce((suma, p) => suma + (p.pret ?? 0), 0);

  return (
    <CartContext.Provider value={{ produse, adauga, scoate, goleste, inCos, total }}>
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart trebuie folosit în interiorul <CartProvider>");
  return ctx;
}
