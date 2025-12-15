// src/lib/localDb.ts
// Minimal IndexedDB KV store (dependency yok)

export type StartupItem = {
  id: string;
  category: string;
  name: string;
  qty: number;
  unitCost: number;
  link: string;
  include: boolean;
};

export type JobTypeDistribution = {
  // Her iş türünün yüzdesi (toplamı 1.0 olmalı)
  splitInner: number;         // Split Klima İç
  splitInnerOuter: number;    // Split Klima İç+Dış
  salonInner: number;         // Salon Tipi İç
  salonInnerOuter: number;    // Salon Tipi İç+Dış
  ceilingInner: number;       // Tavan İç
  ceilingInnerOuter: number;  // Tavan İç+Dış
};

export type PlanInputs = {
  // Genel
  years: number;

  // İş hacmi
  startMonthlyJobs: number;
  yearlyMonthlyIncrement: number;

  // Mevsimsellik (12 ay katsayı)
  // Not: Hesapta ortalaması 1 olacak şekilde normalize edilir.
  seasonalityMonthly: number[];

  // Enflasyon / artış oranları (yıllık %, 0..)
  priceGrowthPctAnnual: number;
  variableCostGrowthPctAnnual: number;
  fixedCostGrowthPctAnnual: number;

  // İş türü dağılımı (yıl bazında)
  jobDistributionByYear: JobTypeDistribution[];

  // Fiyatlar - 6 farklı iş türü
  priceSplitInner: number;
  priceSplitInnerOuter: number;
  priceSalonInner: number;
  priceSalonInnerOuter: number;
  priceCeilingInner: number;
  priceCeilingInnerOuter: number;

  // İş başı değişken giderler
  chemInner: number;      // Kimyasal (tüm iç ünite işleri için)
  chemInnerOuter: number; // Kimyasal (tüm iç+dış ünite işleri için)

  ppeInner: number;       // PPE (tüm iç ünite işleri için)
  ppeInnerOuter: number;  // PPE (tüm iç+dış ünite işleri için)

  fuelPerJob: number;     // Yakıt/Ulaşım (tüm işler için sabit)

  // Yıllık sabit giderler
  marketingAnnual: number;
  commAnnual: number;
  insuranceAnnual: number;
  otherAnnual: number;

  // Ekipman & eğitim
  equipMaintenanceAnnual: number;
  equipExtraByYear: number[];
  initialEquipInvestment: number; // useStartupKit=false ise manuel
  trainingYear1: number;

  // Başlangıç ekipman listesi (değişken)
  useStartupKit: boolean; // true ise Yıl-1 yatırım startupItems toplamından gelir
  startupItems: StartupItem[];

  // Amortisman / geri ödeme ayarları
  paybackIncludeTraining: boolean; // eğitim geri ödeme hesabına dahil mi
  depreciationYears: number; // doğrusal amortisman için yıl
};

export type PlanSettings = {
  plan: PlanInputs;
};

const DB_NAME = "ac-plan-db";
const DB_VERSION = 1;
const STORE = "kv";
const KEY = "settings";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadSettings(): Promise<PlanSettings | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const store = tx.objectStore(STORE);
    const req = store.get(KEY);

    req.onsuccess = () => resolve((req.result as PlanSettings) ?? null);
    req.onerror = () => reject(req.error);

    tx.oncomplete = () => db.close();
  });
}

export async function saveSettings(settings: PlanSettings): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    const req = store.put(settings, KEY);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);

    tx.oncomplete = () => db.close();
  });
}

export async function clearSettings(): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    const req = store.delete(KEY);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);

    tx.oncomplete = () => db.close();
  });
}
