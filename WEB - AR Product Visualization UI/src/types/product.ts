export type PlacementMode = "floor" | "wall";

export type ProductCategory = 
  | "Furniture" 
  | "Lighting" 
  | "Electronics" 
  | "Decor" 
  | "Fixtures" 
  | "Appliances"
  | string;

export interface Product {
  id: string;
  name: string;
  price: string;
  category: ProductCategory;
  model_file: string;
  description: string;
  dimensions: string;
  weight: string;
  material: string;
  placementMode: PlacementMode;
  accentColor: string;
  mockImageKey: string;
}
