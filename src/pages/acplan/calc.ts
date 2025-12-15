// src/pages/acplan/calc.ts
import type { PlanInputs, PlanSettings, StartupItem, JobTypeDistribution } from "../../lib/localDb";

export const MONTHS_TR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

export type MonthlyRow = {
  year: number;
  monthIndex: number; // 0..11
  jobsTotal: number;
  splitInner: number;
  splitInnerOuter: number;
  salonInner: number;
  salonInnerOuter: number;
  ceilingInner: number;
  ceilingInnerOuter: number;
  revenue: number;
  expense: number;
  net: number;
  cumulative: number;
};

export type CostRow = {
  year: number;
  chem: number;
  ppe: number;
  fuel: number;
  marketing: number;
  comm: number;
  insurance: number;
  other: number;
  equipMaintenance: number;
  equipExtra: number;
  equipInvestment: number;
  training: number;
  totalExpense: number;
};

export type PnLRow = {
  year: number;
  avgMonthlyJobs: number;
  splitInner: number;
  splitInnerOuter: number;
  salonInner: number;
  salonInnerOuter: number;
  ceilingInner: number;
  ceilingInnerOuter: number;
  splitInnerRevenue: number;
  splitInnerOuterRevenue: number;
  salonInnerRevenue: number;
  salonInnerOuterRevenue: number;
  ceilingInnerRevenue: number;
  ceilingInnerOuterRevenue: number;
  totalRevenue: number;
  totalExpense: number;
  netProfit: number;
  cumulativeNet: number;
};

export type CalcResult = {
  monthly: MonthlyRow[];
  costRows: CostRow[];
  pnlRows: PnLRow[];
};

export type Amort = {
  equipY1: number;
  trainingY1: number;
  initialOutlay: number;
  monthlyOperatingProfit: number;
  simplePaybackMonths: number | null;
  contributionPerJob: number;
  jobsToPayback: number | null;
  breakEvenLabel: string;
  annualStraightDep: number;
};

export type Summary = {
  totalRevenue: number;
  totalExpense: number;
  totalNet: number;
  y1Net: number;
  yNNet: number;
};

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function uid() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const c: any = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function computeStartupKitTotal(items: StartupItem[]) {
  return (items ?? []).reduce((sum, it) => sum + (it.include ? (it.qty || 0) * (it.unitCost || 0) : 0), 0);
}

export function defaultStartupItems(): StartupItem[] {
  return [
    { id: uid(), category: "Makine", name: "Basınçlı yıkama", qty: 1, unitCost: 4300, link: "", include: true },
    { id: uid(), category: "Makine", name: "Islak/kuru süpürge", qty: 1, unitCost: 9400, link: "", include: true },
    { id: uid(), category: "Ekipman", name: "Klima yıkama brandası/çadırı (split iç ünite)", qty: 1, unitCost: 800, link: "", include: true },
    { id: uid(), category: "Ekipman", name: "5L basınçlı pompa (ilaçlama pompası)", qty: 1, unitCost: 800, link: "", include: true },
    { id: uid(), category: "Bağlantı", name: "Hortum + adaptör + kelepçe seti", qty: 1, unitCost: 600, link: "", include: true },
    { id: uid(), category: "El Aleti", name: "Fin tarağı + fırça seti", qty: 1, unitCost: 600, link: "", include: true },
    { id: uid(), category: "Elektrik", name: "Uzatma kablosu (≈25m, 3x2.5)", qty: 1, unitCost: 700, link: "", include: true },
    { id: uid(), category: "El Aleti", name: "Küçük el aletleri/kelepçe/bant vb.", qty: 1, unitCost: 800, link: "", include: true },
  ];
}

export function defaultSeasonalityOsmaniye(): number[] {
  // yaz yüksek, kış düşük (sonra ortalaması 1 olacak şekilde normalize edilir)
  return [0.55, 0.55, 0.7, 0.85, 1.05, 1.35, 1.6, 1.6, 1.25, 0.9, 0.65, 0.55];
}
export function defaultSeasonalityBalanced(): number[] {
  return Array.from({ length: 12 }, () => 1);
}

export function normalizeSeasonality(arr: number[]) {
  const raw = Array.from({ length: 12 }, (_, i) => {
    const v = Number(arr?.[i]);
    return Number.isFinite(v) && v > 0 ? v : 1;
  });
  const avg = raw.reduce((a, b) => a + b, 0) / 12;
  const norm = avg > 0 ? raw.map((v) => v / avg) : raw;
  return { raw, norm };
}

export function defaultJobDistribution(): JobTypeDistribution {
  return {
    splitInner: 0.40,        // %40 Split İç
    splitInnerOuter: 0.20,   // %20 Split İç+Dış
    salonInner: 0.15,        // %15 Salon İç
    salonInnerOuter: 0.10,   // %10 Salon İç+Dış
    ceilingInner: 0.10,      // %10 Tavan İç
    ceilingInnerOuter: 0.05, // %5 Tavan İç+Dış
  };
}

export function defaultPlanInputs(): PlanInputs {
  const years = 10;
  const defaultDist = defaultJobDistribution();
  
  return {
    years,

    startMonthlyJobs: 5,
    yearlyMonthlyIncrement: 2,

    seasonalityMonthly: defaultSeasonalityOsmaniye(),

    priceGrowthPctAnnual: 20,
    variableCostGrowthPctAnnual: 25,
    fixedCostGrowthPctAnnual: 20,

    jobDistributionByYear: Array.from({ length: years }, () => ({ ...defaultDist })),

    // Fiyatlar
    priceSplitInner: 800,
    priceSplitInnerOuter: 1200,
    priceSalonInner: 1500,
    priceSalonInnerOuter: 2200,
    priceCeilingInner: 1800,
    priceCeilingInnerOuter: 2500,

    // Kimyasal maliyetler - sadece iç/dış ayrımı
    chemInner: 100,
    chemInnerOuter: 180,

    // PPE maliyetleri - sadece iç/dış ayrımı
    ppeInner: 15,
    ppeInnerOuter: 25,

    // Yakıt maliyeti - tüm işler için sabit
    fuelPerJob: 80,

    marketingAnnual: 2400,
    commAnnual: 1800,
    insuranceAnnual: 1000,
    otherAnnual: 1000,

    equipMaintenanceAnnual: 1000,
    equipExtraByYear: [0, 0, 0, 3000, 0, 0, 4000, 0, 0, 5000],
    initialEquipInvestment: 18000,
    trainingYear1: 2000,

    useStartupKit: true,
    startupItems: defaultStartupItems(),

    paybackIncludeTraining: true,
    depreciationYears: 3,
  };
}

function normalizeJobDistribution(dist: JobTypeDistribution | undefined): JobTypeDistribution {
  const d = dist || defaultJobDistribution();
  return {
    splitInner: clamp(d.splitInner ?? 0, 0, 1),
    splitInnerOuter: clamp(d.splitInnerOuter ?? 0, 0, 1),
    salonInner: clamp(d.salonInner ?? 0, 0, 1),
    salonInnerOuter: clamp(d.salonInnerOuter ?? 0, 0, 1),
    ceilingInner: clamp(d.ceilingInner ?? 0, 0, 1),
    ceilingInnerOuter: clamp(d.ceilingInnerOuter ?? 0, 0, 1),
  };
}

export function normalizePlanInputs(p: PlanInputs): PlanInputs {
  const years = clamp(Math.floor(p.years || 10), 1, 30);
  
  const jobDistributionByYear = Array.from({ length: years }, (_, i) => 
    normalizeJobDistribution(p.jobDistributionByYear?.[i])
  );
  
  const equipExtraByYear = Array.from({ length: years }, (_, i) => Math.max(0, p.equipExtraByYear?.[i] ?? 0));

  const seasonalityMonthly = Array.from({ length: 12 }, (_, i) => {
    const v = Number(p.seasonalityMonthly?.[i]);
    return Number.isFinite(v) && v > 0 ? v : 1;
  });

  const startupItems = Array.isArray(p.startupItems) ? p.startupItems : defaultStartupItems();

  return {
    ...p,
    years,

    startMonthlyJobs: Math.max(0, Math.floor(p.startMonthlyJobs ?? 0)),
    yearlyMonthlyIncrement: Math.max(0, Math.floor(p.yearlyMonthlyIncrement ?? 0)),

    seasonalityMonthly,

    priceGrowthPctAnnual: Math.max(0, p.priceGrowthPctAnnual ?? 0),
    variableCostGrowthPctAnnual: Math.max(0, p.variableCostGrowthPctAnnual ?? 0),
    fixedCostGrowthPctAnnual: Math.max(0, p.fixedCostGrowthPctAnnual ?? 0),

    jobDistributionByYear,
    equipExtraByYear,

    // Fiyatlar
    priceSplitInner: Math.max(0, p.priceSplitInner ?? 0),
    priceSplitInnerOuter: Math.max(0, p.priceSplitInnerOuter ?? 0),
    priceSalonInner: Math.max(0, p.priceSalonInner ?? 0),
    priceSalonInnerOuter: Math.max(0, p.priceSalonInnerOuter ?? 0),
    priceCeilingInner: Math.max(0, p.priceCeilingInner ?? 0),
    priceCeilingInnerOuter: Math.max(0, p.priceCeilingInnerOuter ?? 0),

    // Kimyasal
    chemInner: Math.max(0, p.chemInner ?? 0),
    chemInnerOuter: Math.max(0, p.chemInnerOuter ?? 0),

    // PPE
    ppeInner: Math.max(0, p.ppeInner ?? 0),
    ppeInnerOuter: Math.max(0, p.ppeInnerOuter ?? 0),

    // Yakıt
    fuelPerJob: Math.max(0, p.fuelPerJob ?? 0),

    marketingAnnual: Math.max(0, p.marketingAnnual ?? 0),
    commAnnual: Math.max(0, p.commAnnual ?? 0),
    insuranceAnnual: Math.max(0, p.insuranceAnnual ?? 0),
    otherAnnual: Math.max(0, p.otherAnnual ?? 0),

    equipMaintenanceAnnual: Math.max(0, p.equipMaintenanceAnnual ?? 0),
    initialEquipInvestment: Math.max(0, p.initialEquipInvestment ?? 0),
    trainingYear1: Math.max(0, p.trainingYear1 ?? 0),

    useStartupKit: Boolean(p.useStartupKit),
    startupItems: startupItems.map((it, idx) => ({
      id: String(it.id ?? `${Date.now()}-${idx}`),
      category: String(it.category ?? ""),
      name: String(it.name ?? ""),
      qty: Math.max(0, Math.floor(Number(it.qty ?? 0) || 0)),
      unitCost: Math.max(0, Number(it.unitCost ?? 0) || 0),
      link: String(it.link ?? ""),
      include: Boolean(it.include ?? true),
    })),

    paybackIncludeTraining: Boolean(p.paybackIncludeTraining),
    depreciationYears: clamp(Math.floor(p.depreciationYears || 1), 1, years),
  };
}

function powYearFactor(pct: number, yearIndex0: number) {
  const r = Math.max(0, pct) / 100;
  return Math.pow(1 + r, Math.max(0, yearIndex0));
}

export function calcPlan(plan: PlanInputs): CalcResult {
  const p = normalizePlanInputs(plan);
  const years = p.years;
  const { norm: seasonalityNorm } = normalizeSeasonality(p.seasonalityMonthly);

  const startupKitTotal = computeStartupKitTotal(p.startupItems);
  const year1EquipInvestment = p.useStartupKit ? startupKitTotal : p.initialEquipInvestment;

  const monthly: MonthlyRow[] = [];
  const costRows: CostRow[] = [];
  const pnlRows: PnLRow[] = [];

  let cumulative = 0;

  for (let y = 1; y <= years; y++) {
    const yi = y - 1;

    const baseMonthlyJobs = p.startMonthlyJobs + yi * p.yearlyMonthlyIncrement;
    const dist = p.jobDistributionByYear[yi] || defaultJobDistribution();

    const priceFactor = powYearFactor(p.priceGrowthPctAnnual, yi);
    const varFactor = powYearFactor(p.variableCostGrowthPctAnnual, yi);
    const fixedFactor = powYearFactor(p.fixedCostGrowthPctAnnual, yi);

    // Fiyatlar (enflasyonla artmış)
    const prices = {
      splitInner: p.priceSplitInner * priceFactor,
      splitInnerOuter: p.priceSplitInnerOuter * priceFactor,
      salonInner: p.priceSalonInner * priceFactor,
      salonInnerOuter: p.priceSalonInnerOuter * priceFactor,
      ceilingInner: p.priceCeilingInner * priceFactor,
      ceilingInnerOuter: p.priceCeilingInnerOuter * priceFactor,
    };

    // Maliyetler
    const chemInner = p.chemInner * varFactor;
    const chemInnerOuter = p.chemInnerOuter * varFactor;
    const ppeInner = p.ppeInner * varFactor;
    const ppeInnerOuter = p.ppeInnerOuter * varFactor;
    const fuelPerJob = p.fuelPerJob * varFactor;

    const marketing = p.marketingAnnual * fixedFactor;
    const comm = p.commAnnual * fixedFactor;
    const insurance = p.insuranceAnnual * fixedFactor;
    const other = p.otherAnnual * fixedFactor;
    const equipMaintenance = p.equipMaintenanceAnnual * fixedFactor;

    const equipExtra = (p.equipExtraByYear?.[yi] ?? 0) * fixedFactor;
    const equipInvestment = y === 1 ? year1EquipInvestment : 0;
    const training = y === 1 ? p.trainingYear1 : 0;

    const fixedMonthly = (marketing + comm + insurance + other + equipMaintenance) / 12;

    // Yıl toplayıcıları
    let yChem = 0;
    let yPpe = 0;
    let yFuel = 0;
    let yTotalRev = 0;
    
    const yJobs = {
      splitInner: 0,
      splitInnerOuter: 0,
      salonInner: 0,
      salonInnerOuter: 0,
      ceilingInner: 0,
      ceilingInnerOuter: 0,
    };
    
    const yRevenues = {
      splitInner: 0,
      splitInnerOuter: 0,
      salonInner: 0,
      salonInnerOuter: 0,
      ceilingInner: 0,
      ceilingInnerOuter: 0,
    };

    for (let m = 0; m < 12; m++) {
      const monthJobs = baseMonthlyJobs * seasonalityNorm[m];
      
      // İş dağılımı
      const jobs = {
        splitInner: monthJobs * dist.splitInner,
        splitInnerOuter: monthJobs * dist.splitInnerOuter,
        salonInner: monthJobs * dist.salonInner,
        salonInnerOuter: monthJobs * dist.salonInnerOuter,
        ceilingInner: monthJobs * dist.ceilingInner,
        ceilingInnerOuter: monthJobs * dist.ceilingInnerOuter,
      };

      // Gelir hesaplama
      const revenue =
        jobs.splitInner * prices.splitInner +
        jobs.splitInnerOuter * prices.splitInnerOuter +
        jobs.salonInner * prices.salonInner +
        jobs.salonInnerOuter * prices.salonInnerOuter +
        jobs.ceilingInner * prices.ceilingInner +
        jobs.ceilingInnerOuter * prices.ceilingInnerOuter;

      // Değişken gider hesaplama
      const innerJobs = jobs.splitInner + jobs.salonInner + jobs.ceilingInner;
      const innerOuterJobs = jobs.splitInnerOuter + jobs.salonInnerOuter + jobs.ceilingInnerOuter;
      const totalJobs = innerJobs + innerOuterJobs;

      const chemCost = innerJobs * chemInner + innerOuterJobs * chemInnerOuter;
      const ppeCost = innerJobs * ppeInner + innerOuterJobs * ppeInnerOuter;
      const fuelCost = totalJobs * fuelPerJob;

      // Tek seferlik giderleri yılın ilk ayına yaz
      const oneOff = m === 0 ? equipExtra + (y === 1 ? equipInvestment + training : 0) : 0;

      const expense = chemCost + ppeCost + fuelCost + fixedMonthly + oneOff;
      const net = revenue - expense;

      cumulative += net;

      monthly.push({
        year: y,
        monthIndex: m,
        jobsTotal: monthJobs,
        splitInner: jobs.splitInner,
        splitInnerOuter: jobs.splitInnerOuter,
        salonInner: jobs.salonInner,
        salonInnerOuter: jobs.salonInnerOuter,
        ceilingInner: jobs.ceilingInner,
        ceilingInnerOuter: jobs.ceilingInnerOuter,
        revenue,
        expense,
        net,
        cumulative,
      });

      yChem += chemCost;
      yPpe += ppeCost;
      yFuel += fuelCost;
      yTotalRev += revenue;
      yJobs.splitInner += jobs.splitInner;
      yJobs.splitInnerOuter += jobs.splitInnerOuter;
      yJobs.salonInner += jobs.salonInner;
      yJobs.salonInnerOuter += jobs.salonInnerOuter;
      yJobs.ceilingInner += jobs.ceilingInner;
      yJobs.ceilingInnerOuter += jobs.ceilingInnerOuter;
      
      // Gelir detaylarını topla
      yRevenues.splitInner += jobs.splitInner * prices.splitInner;
      yRevenues.splitInnerOuter += jobs.splitInnerOuter * prices.splitInnerOuter;
      yRevenues.salonInner += jobs.salonInner * prices.salonInner;
      yRevenues.salonInnerOuter += jobs.salonInnerOuter * prices.salonInnerOuter;
      yRevenues.ceilingInner += jobs.ceilingInner * prices.ceilingInner;
      yRevenues.ceilingInnerOuter += jobs.ceilingInnerOuter * prices.ceilingInnerOuter;
    }

    const totalExpense =
      yChem + yPpe + yFuel + marketing + comm + insurance + other + equipMaintenance + equipExtra + equipInvestment + training;

    const netProfit = yTotalRev - totalExpense;

    costRows.push({
      year: y,
      chem: yChem,
      ppe: yPpe,
      fuel: yFuel,
      marketing,
      comm,
      insurance,
      other,
      equipMaintenance,
      equipExtra,
      equipInvestment,
      training,
      totalExpense,
    });

    pnlRows.push({
      year: y,
      avgMonthlyJobs: (yJobs.splitInner + yJobs.splitInnerOuter + yJobs.salonInner + yJobs.salonInnerOuter + yJobs.ceilingInner + yJobs.ceilingInnerOuter) / 12,
      splitInner: yJobs.splitInner,
      splitInnerOuter: yJobs.splitInnerOuter,
      salonInner: yJobs.salonInner,
      salonInnerOuter: yJobs.salonInnerOuter,
      ceilingInner: yJobs.ceilingInner,
      ceilingInnerOuter: yJobs.ceilingInnerOuter,
      splitInnerRevenue: yRevenues.splitInner,
      splitInnerOuterRevenue: yRevenues.splitInnerOuter,
      salonInnerRevenue: yRevenues.salonInner,
      salonInnerOuterRevenue: yRevenues.salonInnerOuter,
      ceilingInnerRevenue: yRevenues.ceilingInner,
      ceilingInnerOuterRevenue: yRevenues.ceilingInnerOuter,
      totalRevenue: yTotalRev,
      totalExpense,
      netProfit,
      cumulativeNet: cumulative,
    });
  }

  return { monthly, costRows, pnlRows };
}

function breakEvenLabel(monthly: MonthlyRow[]) {
  const hit = monthly.find((r) => r.cumulative >= 0);
  if (!hit) return "Ödenmiyor (projeksiyonda)";
  return `Yıl ${hit.year} / Ay ${hit.monthIndex + 1}`;
}

export function computeAmort(plan: PlanInputs, res: CalcResult): Amort {
  const p = normalizePlanInputs(plan);
  const y1 = res.pnlRows[0];
  const y1Cost = res.costRows[0];

  const equipY1 = y1Cost?.equipInvestment ?? 0;
  const trainingY1 = y1Cost?.training ?? 0;

  const initialOutlay = equipY1 + (p.paybackIncludeTraining ? trainingY1 : 0);

  const operatingExpenseY1 = (y1Cost?.totalExpense ?? 0) - equipY1 - (p.paybackIncludeTraining ? trainingY1 : 0);
  const operatingProfitY1 = (y1?.totalRevenue ?? 0) - operatingExpenseY1;
  const monthlyOperatingProfit = operatingProfitY1 / 12;
  const simplePaybackMonths = monthlyOperatingProfit > 0 ? initialOutlay / monthlyOperatingProfit : null;

  const totalJobs = Math.max(1, 
    (y1?.splitInner ?? 0) + 
    (y1?.splitInnerOuter ?? 0) + 
    (y1?.salonInner ?? 0) + 
    (y1?.salonInnerOuter ?? 0) + 
    (y1?.ceilingInner ?? 0) + 
    (y1?.ceilingInnerOuter ?? 0)
  );
  const avgPrice = (y1?.totalRevenue ?? 0) / totalJobs;
  const avgVar = ((y1Cost?.chem ?? 0) + (y1Cost?.ppe ?? 0) + (y1Cost?.fuel ?? 0)) / totalJobs;
  const contributionPerJob = avgPrice - avgVar;
  const jobsToPayback = contributionPerJob > 0 ? initialOutlay / contributionPerJob : null;

  const depYears = clamp(Math.floor(p.depreciationYears || 1), 1, p.years);
  const annualStraightDep = depYears > 0 ? equipY1 / depYears : 0;

  return {
    equipY1,
    trainingY1,
    initialOutlay,
    monthlyOperatingProfit,
    simplePaybackMonths,
    contributionPerJob,
    jobsToPayback,
    breakEvenLabel: breakEvenLabel(res.monthly),
    annualStraightDep,
  };
}

export function summarize(res: CalcResult): Summary {
  const totalRevenue = res.pnlRows.reduce((s, r) => s + r.totalRevenue, 0);
  const totalExpense = res.pnlRows.reduce((s, r) => s + r.totalExpense, 0);
  const totalNet = res.pnlRows.reduce((s, r) => s + r.netProfit, 0);
  const y1Net = res.pnlRows[0]?.netProfit ?? 0;
  const yNNet = res.pnlRows[res.pnlRows.length - 1]?.netProfit ?? 0;
  return { totalRevenue, totalExpense, totalNet, y1Net, yNNet };
}

export function defaultAppState(): PlanSettings {
  return {
    plan: defaultPlanInputs(),
  };
}

export function normalizeAppState(raw: unknown): PlanSettings {
  const base = defaultAppState();
  const maybe = raw as Partial<PlanSettings> | null;

  if (maybe && maybe.plan) {
    return {
      plan: normalizePlanInputs(maybe.plan),
    };
  }

  // Eski senaryo tabanlı yapıyı migrate et
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const old = raw as any;
  if (old && old.scenarios && Array.isArray(old.scenarios) && old.scenarios.length > 0) {
    // İlk senaryonun planını al
    const firstScenario = old.scenarios[0];
    return {
      plan: normalizePlanInputs(firstScenario.plan ?? defaultPlanInputs()),
    };
  }

  return base;
}
