import type { ProductCategory } from "@/types/domain";

export function categoryImage(category: ProductCategory | string) {
  if (category === "fruit") return "/images/categories/fruit.jpg";
  if (category === "vegetables") return "/images/categories/vegetables.jpg";
  if (category === "drinks") return "/images/categories/drinks.jpg";
  return `/images/categories/${category}.jpg`;
}

export const HERO_FLOATING_IMAGES: { src: string; alt: string }[] = [
  { src: "/images/categories/fruit.jpg", alt: "Fresh Karnataka Orchard Fruits" },
  { src: "/images/categories/vegetables.jpg", alt: "Crisp Organic Farm Vegetables" },
  { src: "/images/categories/drinks.jpg", alt: "Healthy Cold-Pressed Juices & Elixirs" },
  { src: "/images/producers/fruit-orchard.jpg", alt: "Western Ghats Fruit Groves" },
  { src: "/images/hero/market-stall.jpg", alt: "Karnataka Harvest Market Stall" },
];
