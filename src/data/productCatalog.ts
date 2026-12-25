export interface CatalogProduct {
  name: string;
  sugarGrams: number;
  servingSize: string;
  category: "low" | "medium" | "high";
  icon: string;
  equivalentTeaspoons: number;
}

export const PRODUCT_CATALOG: CatalogProduct[] = [
  { name: "Fanta Orange", sugarGrams: 44, servingSize: "1 bottle (50cl)", category: "high", icon: "🥤", equivalentTeaspoons: 11 },
  { name: "Coca-Cola (less sugar)", sugarGrams: 38, servingSize: "1 bottle (50cl)", category: "high", icon: "🥤", equivalentTeaspoons: 9 },
  { name: "Sprite", sugarGrams: 44, servingSize: "1 bottle (50cl)", category: "high", icon: "🥤", equivalentTeaspoons: 11 },
  { name: "American Cola", sugarGrams: 45, servingSize: "1 bottle (60cl)", category: "high", icon: "🥤", equivalentTeaspoons: 11 },
  { name: "Fearless Energy Drink", sugarGrams: 50, servingSize: "1 bottle (50cl)", category: "high", icon: "🥤", equivalentTeaspoons: 12 },
  { name: "Pepsi (less sugar)", sugarGrams: 43, servingSize: "1 bottle (60cl)", category: "high", icon: "🥤", equivalentTeaspoons: 11 },
  { name: "Pure Water", sugarGrams: 0, servingSize: "1 glass", category: "low", icon: "💧", equivalentTeaspoons: 0 },
];
