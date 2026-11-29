export type OperatorRole = "owner" | "manager" | "pharmacist";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: OperatorRole;
  storeName: string;
  drugLicenseNo: string;
}

export interface StoredAccount extends AuthUser {
  password: string;
  createdAt: string;
}

export type BatchStatus =
  | "active"
  | "quarantined"
  | "recalled"
  | "swapped"
  | "depleted";

export type StockVelocity = "fast" | "medium" | "slow";
export type ScheduleClass = "OTC" | "Sch-H" | "Sch-H1" | "Sch-X";

export interface InventoryBatch {
  id: string;
  batchId: string;
  name: string;
  saltComposition: string;
  manufacturer: string;
  category:
    | "Biologics & Insulin"
    | "Vaccines"
    | "Cardiology"
    | "Antibiotics"
    | "Analgesics"
    | "Oncology"
    | "Respiratory";
  scheduleClass: ScheduleClass;
  drawerCode: string; // e.g. R1-S1-D01
  rackZone: "Rack A (Fast-Movers)" | "Rack B (Cryo Vault)" | "Rack C (Schedule H1)" | "Rack D (High-Value)";
  manufactureDate: string;
  expiryDate: string;
  sealedStrips: number;
  looseTablets: number; // Loose cut-strip tracking!
  tabletsPerStrip: number;
  reorderPoint: number;
  unitPrice: number; // INR per strip/pack
  marginPercent: number;
  bioequivalentAlt?: string; // Exact same salt higher-margin substitute
  altMarginUplift?: number; // Extra % margin gained
  gs1Hash: string; // Anti-counterfeit GS1 batch signature
  gs1Verified: boolean;
  shelfZoneId: string;
  shelfZoneLabel: string;
  status: BatchStatus;
  velocity: StockVelocity;
}

export interface TelemetryPoint {
  time: string;
  temp: number;
  humidity: number;
}

export interface StorageZone {
  id: string;
  name: string;
  code: string;
  minTemp: number;
  maxTemp: number;
  currentTemp: number;
  humidity: number;
  maxHumidity: number;
  status: "optimal" | "warning" | "breach";
  breachReason?: string;
  telemetry: TelemetryPoint[];
}

export interface ExpirySwapOffer {
  id: string;
  batchDbId: string;
  batchId: string;
  medicineName: string;
  saltComposition: string;
  daysToExpiry: number;
  unitsAvailable: number;
  originalValue: number;
  recoveryValue: number;
  recoveryPercent: number;
  matchedPartner: string;
  partnerCity: string;
  distanceKm: number;
  partnerDailyDemand: number;
  status: "Matched" | "Swap Dispatched" | "Value Recovered";
}

export interface Supplier {
  id: string;
  name: string;
  city: string;
  distanceKm: number;
  estDeliveryHours: number;
  unitPriceMultiplier: number;
  aiTrustScore: number;
  coldChainCertified: boolean;
  specialties: string[];
  activeContracts: number;
}

export interface RestockOrderItem {
  batchName: string;
  saltComposition: string;
  quantity: number;
  unitPrice: number;
  reason: string;
}

export interface RestockOrder {
  id: string;
  orderCode: string;
  supplierId: string;
  supplierName: string;
  items: RestockOrderItem[];
  totalCost: number;
  status: "Submitted" | "Dispatched" | "Cold-Chain Transit" | "Delivered";
  etaHours: number;
  createdAt: string;
}

export interface EpidemicSignal {
  id: string;
  region: string;
  trigger: string;
  severity: "High Surge" | "Elevated" | "Watch";
  affectedCategory: string;
  demandMultiplier: number;
  recommendedAction: string;
}

export interface DemandForecastPoint {
  month: string;
  actual: number | null;
  forecast: number;
  epidemicAdjusted: number;
  coldChainDemand: number;
}

export interface VelocityMatrixPoint {
  name: string;
  category: string;
  monthlyTurnover: number;
  marginPercent: number;
  daysOfCover: number;
  quadrant: "Fast-Mover" | "Core Steady" | "Slow-Mover" | "Critical Watch";
}
