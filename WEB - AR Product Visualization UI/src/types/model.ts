export interface ModelData {
  model_url: string;
  scale: number;
  rotation: number;
}

export interface TransformData {
  scale: number;
  rotation: number;
}

export interface PlacedModelInstance {
  id: string;
  productId: string;
  position: [number, number, number];
  rotation: number;
  scale: number;
}
