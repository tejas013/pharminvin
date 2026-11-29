import {
  ExpirySwapOffer,
  InventoryBatch,
  RestockOrder,
  StorageZone,
  Supplier,
} from "@/types/pharminvin";
import {
  getInitialInventory,
  getInitialOrders,
  getInitialStorageZones,
  getInitialSuppliers,
  getInitialSwapOffers,
} from "./seedData";

interface ServerStore {
  inventory: InventoryBatch[];
  storageZones: StorageZone[];
  suppliers: Supplier[];
  orders: RestockOrder[];
  swaps: ExpirySwapOffer[];
}

const globalForStore = globalThis as unknown as {
  __pharminvinV4Store?: ServerStore;
};

export function getServerStore(): ServerStore {
  if (!globalForStore.__pharminvinV4Store) {
    globalForStore.__pharminvinV4Store = {
      inventory: getInitialInventory(),
      storageZones: getInitialStorageZones(),
      suppliers: getInitialSuppliers(),
      orders: getInitialOrders(),
      swaps: getInitialSwapOffers(),
    };
  }
  return globalForStore.__pharminvinV4Store;
}
