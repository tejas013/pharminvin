import {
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
} from "./seedData";

interface ServerStore {
  inventory: InventoryBatch[];
  storageZones: StorageZone[];
  suppliers: Supplier[];
  orders: RestockOrder[];
}

const globalForStore = globalThis as unknown as {
  __pharminvinStoreV4?: ServerStore;
};

export function getServerStore(): ServerStore {
  if (!globalForStore.__pharminvinStoreV4) {
    globalForStore.__pharminvinStoreV4 = {
      inventory: getInitialInventory(),
      storageZones: getInitialStorageZones(),
      suppliers: getInitialSuppliers(),
      orders: getInitialOrders(),
    };
  }
  return globalForStore.__pharminvinStoreV4;
}
