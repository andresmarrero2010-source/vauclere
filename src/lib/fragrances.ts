export type Fragrance = {
  slug: string;
  name: string;
  line: string;
  description: string;
  notes: { top: string; heart: string; base: string };
  price: string;
  /** Liquid tint used by the 3D flacon and the icons. */
  liquid: string;
  mineral: string;
  /** Written as it reads mid-sentence (proper nouns capitalised). */
  origin: string;
  character: string;
  intensity: "Suave" | "Media" | "Alta";
  isNew?: boolean;
};

export const fragrances: Fragrance[] = [
  {
    slug: "ambre-de-sel",
    name: "Ambre de sel",
    line: "Ámbar gris y sal marina sobre la piel caliente.",
    description:
      "Nace de la sal que cristaliza en las salinas de la Camarga al final del verano. Abre luminoso y se vuelve cálido, casi táctil, a lo largo del día.",
    notes: {
      top: "Sal de la Camarga, bergamota",
      heart: "Siempreviva, alga roja",
      base: "Ámbar gris, ládano",
    },
    price: "240 €",
    liquid: "#c27a2e",
    mineral: "Sal",
    origin: "salinas de la Camarga",
    character: "Cálido y luminoso",
    intensity: "Media",
  },
  {
    slug: "vetiver-noir",
    name: "Vétiver noir",
    line: "La tierra justo después de la tormenta.",
    description:
      "Un vetiver ahumado sobre un acorde de piedra mojada que recreamos a partir de esquisto de los Alpes Marítimos. Seco, profundo y muy persistente.",
    notes: {
      top: "Pimienta negra, pomelo",
      heart: "Vetiver de Haití, acorde de piedra mojada",
      base: "Cedro del Atlas, musgo de roble",
    },
    price: "260 €",
    liquid: "#5b6431",
    mineral: "Esquisto",
    origin: "Alpes Marítimos",
    character: "Terroso y ahumado",
    intensity: "Alta",
  },
  {
    slug: "iris-de-craie",
    name: "Iris de craie",
    line: "Polvo de tiza y raíz de iris, casi transparente.",
    description:
      "La raíz de iris reposa tres años antes de destilarse. La acompañamos con un acorde de tiza que la vuelve fresca, empolvada y silenciosa.",
    notes: {
      top: "Aldehídos, pera",
      heart: "Iris pallida, violeta",
      base: "Almizcle blanco, acorde de tiza",
    },
    price: "280 €",
    liquid: "#a48fc6",
    mineral: "Tiza",
    origin: "canteras de Champaña",
    character: "Empolvado y fresco",
    intensity: "Suave",
    isNew: true,
  },
];

export const coffret = {
  slug: "coffret",
  name: "Coffret de descubrimiento",
  line: "Los tres perfumes en formato de 10 ml para probarlos con calma en casa.",
  contents: "3 frascos de 10 ml",
  price: "45 €",
};

/** Uppercases the first letter, for values shown at the start of a line. */
export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
