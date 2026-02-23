import type { IStorage } from "./storage.interface";
import { CosStorage } from "./cos";

let storage: IStorage | null = null;

export function getStorage(): { storage: IStorage; type: "cos" } {
  if (!storage) {
    storage = new CosStorage();
  }

  return { storage, type: "cos" };
}
