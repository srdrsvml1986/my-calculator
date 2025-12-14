// src/pages/acplan/calc.ts
import type { PlanInputs, PlanSettings, Scenario, StartupItem } from "../../lib/localDb";

export const MONTHS_TR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

export type MonthlyRow = {
  year: number;
  monthIndex: number; // 0..11
  jobsTotal: number;
  normalJobs: number;
  bigJobs: number;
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
  normalJobs: number;
  bigJobs: number;
  normalRevenue: number;
  bigRevenue: number;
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

export function defaultPlanInputs(): PlanInputs {
  const years = 10;
  return {
    years,

    startMonthlyJobs: 5,
    yearlyMonthlyIncrement: 2,

    seasonalityMonthly: defaultSeasonalityOsmaniye(),

    priceGrowthPctAnnual: 20,
    variableCostGrowthPctAnnual: 25,
    fixedCostGrowthPctAnnual: 20,

    priceNormal: 1000,
    priceBig: 2000,

    bigShareByYear: [0, 0, 0.1, 0.1, 0.15, 0.15, 0.2, 0.2, 0.25, 0.25],

    chemNormal: 120,
    chemBig: 200,
    ppeNormal: 20,
    ppeBig: 20,
    fuelNormal: 100,
    fuelBig: 150,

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

export function normalizePlanInputs(p: PlanInputs): PlanInputs {
  const years = clamp(Math.floor(p.years || 10), 1, 30);
  const bigShareByYear = Array.from({ length: years }, (_, i) => clamp(p.bigShareByYear?.[i] ?? 0, 0, 1));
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

    priceNormal: Math.max(0, p.priceNormal ?? 0),
    priceBig: Math.max(0, p.priceBig ?? 0),

    bigShareByYear,
    equipExtraByYear,

    chemNormal: Math.max(0, p.chemNormal ?? 0),
    chemBig: Math.max(0, p.chemBig ?? 0),
    ppeNormal: Math.max(0, p.ppeNormal ?? 0),
    ppeBig: Math.max(0, p.ppeBig ?? 0),
    fuelNormal: Math.max(0, p.fuelNormal ?? 0),
    fuelBig: Math.max(0, p.fuelBig ?? 0),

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
    const bigShare = clamp(p.bigShareByYear?.[yi] ?? 0, 0, 1);

    const priceFactor = powYearFactor(p.priceGrowthPctAnnual, yi);
    const varFactor = powYearFactor(p.variableCostGrowthPctAnnual, yi);
    const fixedFactor = powYearFactor(p.fixedCostGrowthPctAnnual, yi);

    const priceNormal = p.priceNormal * priceFactor;
    const priceBig = p.priceBig * priceFactor;

    const chemNormal = p.chemNormal * varFactor;
    const chemBig = p.chemBig * varFactor;
    const ppeNormal = p.ppeNormal * varFactor;
    const ppeBig = p.ppeBig * varFactor;
    const fuelNormal = p.fuelNormal * varFactor;
    const fuelBig = p.fuelBig * varFactor;

    const marketing = p.marketingAnnual * fixedFactor;
    const comm = p.commAnnual * fixedFactor;
    const insurance = p.insuranceAnnual * fixedFactor;
    const other = p.otherAnnual * fixedFactor;
    const equipMaintenance = p.equipMaintenanceAnnual * fixedFactor;

    const equipExtra = (p.equipExtraByYear?.[yi] ?? 0) * fixedFactor;
    const equipInvestment = y === 1 ? year1EquipInvestment : 0;
    const training = y === 1 ? p.trainingYear1 : 0;

    const fixedMonthly = (marketing + comm + insurance + other + equipMaintenance) / 12;

    // yıl toplayıcıları
    let yChem = 0;
    let yPpe = 0;
    let yFuel = 0;
    let yNormalJobs = 0;
    let yBigJobs = 0;
    let yNormalRev = 0;
    let yBigRev = 0;

    for (let m = 0; m < 12; m++) {
      const monthJobs = baseMonthlyJobs * seasonalityNorm[m];
      const bigJobs = monthJobs * bigShare;
      const normalJobs = Math.max(0, monthJobs - bigJobs);

      const normalRevenue = normalJobs * priceNormal;
      const bigRevenue = bigJobs * priceBig;
      const revenue = normalRevenue + bigRevenue;

      const chem = normalJobs * chemNormal + bigJobs * chemBig;
      const ppe = normalJobs * ppeNormal + bigJobs * ppeBig;
      const fuel = normalJobs * fuelNormal + bigJobs * fuelBig;

      // tek seferlik giderleri yılın ilk ayına yaz (muhafazakâr varsayım)
      const oneOff = m === 0 ? equipExtra + (y === 1 ? equipInvestment + training : 0) : 0;

      const expense = chem + ppe + fuel + fixedMonthly + oneOff;
      const net = revenue - expense;

      cumulative += net;

      monthly.push({
        year: y,
        monthIndex: m,
        jobsTotal: monthJobs,
        normalJobs,
        bigJobs,
        revenue,
        expense,
        net,
        cumulative,
      });

      yChem += chem;
      yPpe += ppe;
      yFuel += fuel;
      yNormalJobs += normalJobs;
      yBigJobs += bigJobs;
      yNormalRev += normalRevenue;
      yBigRev += bigRevenue;
    }

    const totalRevenue = yNormalRev + yBigRev;

    // yıl giderini bileşenlerden kur (aylık toplamla birebir tutar)
    const totalExpense =
      yChem + yPpe + yFuel + marketing + comm + insurance + other + equipMaintenance + equipExtra + equipInvestment + training;

    const netProfit = totalRevenue - totalExpense;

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
      avgMonthlyJobs: (yNormalJobs + yBigJobs) / 12,
      normalJobs: yNormalJobs,
      bigJobs: yBigJobs,
      normalRevenue: yNormalRev,
      bigRevenue: yBigRev,
      totalRevenue,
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

  const jobs = Math.max(1, (y1?.normalJobs ?? 0) + (y1?.bigJobs ?? 0));
  const avgPrice = (y1?.totalRevenue ?? 0) / jobs;
  const avgVar = ((y1Cost?.chem ?? 0) + (y1Cost?.ppe ?? 0) + (y1Cost?.fuel ?? 0)) / jobs;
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

export function makeScenario(name: string, base: PlanInputs, tweaks?: Partial<PlanInputs>): Scenario {
  return { id: uid(), name, plan: normalizePlanInputs({ ...base, ...(tweaks ?? {}) } as PlanInputs) };
}

export function defaultAppState(): PlanSettings {
  const base = defaultPlanInputs();
  const b = makeScenario("Senaryo B — Sınırlı portföyle yavaş büyüme (Baz)", base);
  const a = makeScenario("Senaryo A — Daha hızlı büyüme", base, {
    startMonthlyJobs: Math.max(0, base.startMonthlyJobs + 3),
    yearlyMonthlyIncrement: Math.max(0, base.yearlyMonthlyIncrement + 1),
  });
  const c = makeScenario("Senaryo C — Daha muhafazakâr", base, {
    startMonthlyJobs: Math.max(0, base.startMonthlyJobs - 2),
    yearlyMonthlyIncrement: Math.max(0, base.yearlyMonthlyIncrement - 1),
  });

  return { activeScenarioId: b.id, scenarios: [a, b, c], ui: { compareMode: true } };
}

export function normalizeAppState(raw: unknown): PlanSettings {
  const base = defaultAppState();
  const maybe = raw as Partial<PlanSettings> | null;

  if (maybe && Array.isArray(maybe.scenarios)) {
    const scenarios: Scenario[] = maybe.scenarios.map((s) => ({
      id: String((s as Scenario).id ?? uid()),
      name: String((s as Scenario).name ?? "Senaryo"),
      plan: normalizePlanInputs((s as Scenario).plan ?? defaultPlanInputs()),
    }));
    const active = String(maybe.activeScenarioId ?? scenarios[0]?.id ?? base.activeScenarioId);
    return {
      activeScenarioId: scenarios.some((x) => x.id === active) ? active : scenarios[0]?.id ?? base.activeScenarioId,
      scenarios: scenarios.length ? scenarios : base.scenarios,
      ui: { compareMode: Boolean(maybe.ui?.compareMode ?? base.ui?.compareMode) },
    };
  }

  // eski tek-plan migrate (isteğe bağlı)
  const old = raw as Partial<PlanInputs> | null;
  if (old && typeof old === "object" && "years" in old) {
    const p = normalizePlanInputs({ ...defaultPlanInputs(), ...old } as PlanInputs);
    const b = makeScenario("Senaryo B — Sınırlı portföyle yavaş büyüme (Baz)", p);
    return { activeScenarioId: b.id, scenarios: [b], ui: { compareMode: false } };
  }

  return base;
}
