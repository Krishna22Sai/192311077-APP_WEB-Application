import * as THREE from "three";
import { loadARModel } from "./modelLoader";

export class ModelCache {
  private static instance: ModelCache;
  private cache = new Map<string, THREE.Group>();
  private loadingPromises = new Map<string, Promise<THREE.Group>>();

  private constructor() {}

  public static getInstance(): ModelCache {
    if (!ModelCache.instance) {
      ModelCache.instance = new ModelCache();
    }
    return ModelCache.instance;
  }

  public async getModel(modelUrl: string, productKey: string): Promise<THREE.Group> {
    const key = `${modelUrl}_${productKey}`;

    if (this.cache.has(key)) {
      return this.cache.get(key)!.clone();
    }

    if (this.loadingPromises.has(key)) {
      const group = await this.loadingPromises.get(key)!;
      return group.clone();
    }

    const loadPromise = loadARModel({ modelUrl, productKey });
    this.loadingPromises.set(key, loadPromise);

    try {
      const loadedGroup = await loadPromise;
      this.cache.set(key, loadedGroup);
      this.loadingPromises.delete(key);
      return loadedGroup.clone();
    } catch (err) {
      this.loadingPromises.delete(key);
      throw err;
    }
  }

  public clearCache(): void {
    this.cache.clear();
    this.loadingPromises.clear();
  }
}
