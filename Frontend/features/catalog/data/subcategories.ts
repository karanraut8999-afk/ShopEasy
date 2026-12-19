export interface SubcategoryItem {
  id: string;
  label: string;
  parentCategory: string;
  query: string;
  image: string;
}

export const SUBCATEGORIES: SubcategoryItem[] = [
  {
    id: "ceramics-tableware",
    label: "Tableware & Mugs",
    parentCategory: "Ceramics",
    query: "mug",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=240&q=80",
  },
  {
    id: "ceramics-vases",
    label: "Vases & Planters",
    parentCategory: "Ceramics",
    query: "vase",
    image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=240&q=80",
  },
  {
    id: "lighting-table",
    label: "Table Lamps",
    parentCategory: "Lighting",
    query: "lamp",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=240&q=80",
  },
  {
    id: "lighting-pendants",
    label: "Pendant Lights",
    parentCategory: "Lighting",
    query: "light",
    image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=240&q=80",
  },
  {
    id: "textiles-throws",
    label: "Throws & Blankets",
    parentCategory: "Textiles",
    query: "throw",
    image: "https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?w=240&q=80",
  },
  {
    id: "textiles-cushions",
    label: "Cushion Covers",
    parentCategory: "Textiles",
    query: "linen",
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=240&q=80",
  },
  {
    id: "objects-trays",
    label: "Stone Trays",
    parentCategory: "Objects",
    query: "tray",
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=240&q=80",
  },
  {
    id: "objects-brass",
    label: "Brassware",
    parentCategory: "Objects",
    query: "brass",
    image: "https://images.unsplash.com/photo-1602872030219-ad2b9a54315c?w=240&q=80",
  },
];
