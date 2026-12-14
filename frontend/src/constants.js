export const CONDITII = [
  { value: "new", label: "New" },
  { value: "used", label: "Used" },
  { value: "open-box", label: "Open-Box" },
];

export const ETICHETE_CONDITIE = Object.fromEntries(
  CONDITII.map((c) => [c.value, c.label])
);

// Prețurile se afișează ca în magazinele românești: 1.450 RON
const FORMAT_PRET = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 2 });

export function formatPret(pret) {
  return pret == null ? "Price on request" : `${FORMAT_PRET.format(pret)} RON`;
}

// Specificațiile se scriu separate prin „·”, „;” sau pe rânduri diferite
export function listaSpecificatii(text) {
  return (text || "").split(/\s*(?:·|;|\n)\s*/).filter(Boolean);
}
