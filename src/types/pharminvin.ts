export type UserRole = "owner" | "manager";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  facility: string;
  licenseId?: string;
}

export interface StoredAccount extends AuthUser {
  password: string;
  createdAt: string;
}

export type BatchStatus = "active" | "quarantined" | "depleted" | "swapped";
export type StockVelocity = "fast" | "medium" | "slow";
export type CdscoStatus = "verified" | "recall_alert";

export interface InventoryBatch {
  id: string;
  batchId: string;
  name: string;
  genericName: string;
  saltGroup: string;
  manufacturer: string;
  category:
    | "Biologics & Insulin"
    | "Vaccines"
    | "Cardiology"
    | "Antibiotics"
    | "Analgesics"
    | "Oncology"
    | "Respiratory";
  manufactureDate: string;
  expiryDate: string;
  quantity: number;
  reorderPoint: number;
  unitPrice: number;
  marginPercent: number;
  shelfZoneId: string;
  shelfZoneLabel: string;
  drawerCode: string; // e.g., R1-A02
  rackBay: "Rack Alpha (Fast)" | "Rack Beta (Ambient)" | "Cryo-Bay Gamma";
  gs1Hash: string;
  cdscoStatus: CdscoStatus;
  status: BatchStatus;
  velocity: StockVelocity;
}

export interface SwapOpportunity {
  id: string;
  batchId: string;
  medicineName: string;
  partnerPharmacy: string;
  location: string;
  distanceKm: number;
  demandSpikePercent: number;
  unitsRequested: number;
  recoveryPercent: number;
  estimatedRecoveryInr: number;
  status: "ready" | "liquidated";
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
  genericName: string;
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

export interface DemandForecastPoint {
  month: string;
  actual: number | null;
  forecast: number;
  seasonalIndex: number;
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
