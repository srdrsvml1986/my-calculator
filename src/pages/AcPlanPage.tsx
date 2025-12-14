// src/pages/AcPlanPage.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import { clearSettings, loadSettings, saveSettings, type PlanInputs, type PlanSettings } from "../lib/localDb";
import "./AcPlanPage.css";

import {
  calcPlan,
  computeAmort,
  defaultAppState,
  normalizeAppState,
  normalizePlanInputs,
  summarize,
} from "./acplan/calc";

import { ScenarioBar } from "./acplan/components/ScenarioBar";
import { InputsPanel } from "./acplan/components/InputsPanel";
import { SeasonalityEditor } from "./acplan/components/SeasonalityEditor";
import { BigShareEditor, EquipExtraEditor } from "./acplan/components/YearArrayEditors";
import { StartupKitTable } from "./acplan/components/StartupKitTable";
import { AmortPanel } from "./acplan/components/AmortPanel";
import { CostTable, PnLTable } from "./acplan/components/Tables";
import { MultiLineChart, BarChart } from "./acplan/components/Charts";
import { CompareTable } from "./acplan/components/CompareTable";
import { MONTHS_TR } from "./acplan/calc";

function downloadJson(filename: string, obj: unknown) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AcPlanPage() {
  const [state, setState] = useState<PlanSettings>(() => defaultAppState());
  const [status, setStatus] = useState("");
  const importRef = useRef<HTMLInputElement | null>(null);

  // load
  useEffect(() => {
    let mounted = true;
    loadSettings()
      .then((raw) => {
        if (!mounted) return;
        if (raw) setState(normalizeAppState(raw));
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  // autosave
  useEffect(() => {
    const t = setTimeout(() => saveSettings(state).catch(() => {}), 300);
    return () => clearTimeout(t);
  }, [state]);

  const activeScenario = useMemo(() => state.scenarios.find((s) => s.id === state.activeScenarioId) ?? state.scenarios[0], [state]);
  const activePlan = normalizePlanInputs(activeScenario.plan);

  function setActiveScenarioId(id: string) {
    setState((p) => ({ ...p, activeScenarioId: id }));
  }

  function renameScenario(id: string, name: string) {
    setState((p) => ({ ...p, scenarios: p.scenarios.map((s) => (s.id === id ? { ...s, name } : s)) }));
  }

  function updateActivePlan(patch: Partial<PlanInputs>, opts?: { syncYears?: boolean }) {
    setState((prev) => {
      const scenarios = prev.scenarios.map((sc) => {
        if (sc.id !== prev.activeScenarioId) return sc;
        return { ...sc, plan: normalizePlanInputs({ ...sc.plan, ...patch } as PlanInputs) };
      });

      if (opts?.syncYears && typeof patch.years === "number") {
        const years = Math.max(1, Math.floor(patch.years));
        return {
          ...prev,
          scenarios: scenarios.map((sc) => ({ ...sc, plan: normalizePlanInputs({ ...sc.plan, years } as PlanInputs) })),
        };
      }

      return { ...prev, scenarios };
    });
  }

  function setCompareMode(v: boolean) {
    setState((p) => ({ ...p, ui: { ...(p.ui ?? {}), compareMode: v } }));
  }

  function addScenario() {
    setState((prev) => {
      const base = normalizePlanInputs(activeScenario.plan);
      const sc = { id: crypto.randomUUID?.() ?? `${Date.now()}`, name: `Yeni Senaryo ${prev.scenarios.length + 1}`, plan: base };
      return { ...prev, activeScenarioId: sc.id, scenarios: [...prev.scenarios, sc] };
    });
  }

  function duplicateScenario() {
    setState((prev) => {
      const cur = prev.scenarios.find((s) => s.id === prev.activeScenarioId) ?? prev.scenarios[0];
      const sc = { id: crypto.randomUUID?.() ?? `${Date.now()}`, name: `${cur.name} (Kopya)`, plan: normalizePlanInputs(cur.plan) };
      return { ...prev, activeScenarioId: sc.id, scenarios: [...prev.scenarios, sc] };
    });
  }

  function deleteScenario() {
    setState((prev) => {
      if (prev.scenarios.length <= 1) return prev;
      const remaining = prev.scenarios.filter((s) => s.id !== prev.activeScenarioId);
      return { ...prev, scenarios: remaining, activeScenarioId: remaining[0].id };
    });
  }

  function onExport() {
    downloadJson("ac-plan.json", state);
    setStatus("JSON dışa aktarıldı.");
    setTimeout(() => setStatus(""), 2000);
  }

  function onImportClick() {
    importRef.current?.click();
  }

  async function onImportFile(file: File | null) {
    if (!file) return;
    try {
      const txt = await file.text();
      const obj = JSON.parse(txt);
      setState(normalizeAppState(obj));
      setStatus("JSON içe aktarıldı.");
      setTimeout(() => setStatus(""), 2000);
    } catch {
      setStatus("JSON içe aktarılamadı.");
      setTimeout(() => setStatus(""), 2500);
    }
  }

  function onReset() {
    setState(defaultAppState());
    clearSettings().catch(() => {});
    setStatus("Varsayılanlara dönüldü.");
    setTimeout(() => setStatus(""), 2000);
  }

  // calc all scenarios
  const bundles = useMemo(() => {
    return state.scenarios.map((sc) => {
      const plan = normalizePlanInputs(sc.plan);
      // equipInvestment source: kit total vs manual (Yıl-1)
      // zaten calcPlan içinde handle ediliyor; burada sadece plan normalize
      const res = calcPlan(plan);
      const amort = computeAmort(plan, res);
      const sum = summarize(res);
      return { scenario: sc, plan, res, amort, sum };
    });
  }, [state.scenarios]);

  const activeBundle = useMemo(
    () => bundles.find((b) => b.scenario.id === state.activeScenarioId) ?? bundles[0],
    [bundles, state.activeScenarioId]
  );

  const compareMode = Boolean(state.ui?.compareMode);

  // charts data
  const yearLabels = useMemo(() => {
    const years = Math.max(...bundles.map((b) => b.plan.years));
    return Array.from({ length: years }, (_, i) => `Y${i + 1}`);
  }, [bundles]);

  const yearlyNetSeries = useMemo(() => {
    const years = yearLabels.length;
    return bundles.map((b) => ({
      id: b.scenario.id,
      name: b.scenario.name,
      values: Array.from({ length: years }, (_, i) => b.res.pnlRows[i]?.netProfit ?? 0),
    }));
  }, [bundles, yearLabels.length]);

  const cumulativeSeries = useMemo(() => {
    const years = yearLabels.length;
    return bundles.map((b) => ({
      id: b.scenario.id,
      name: b.scenario.name,
      values: Array.from({ length: years }, (_, i) => b.res.pnlRows[i]?.cumulativeNet ?? 0),
    }));
  }, [bundles, yearLabels.length]);

  const y1Monthly = useMemo(() => {
    const rows = activeBundle.res.monthly.filter((r) => r.year === 1);
    return { labels: rows.map((r) => MONTHS_TR[r.monthIndex]), values: rows.map((r) => r.net) };
  }, [activeBundle.res.monthly]);

  const compareRows = useMemo(() => {
    return bundles.map((b) => ({
      scenario: b.scenario,
      totalRevenue: b.sum.totalRevenue,
      totalExpense: b.sum.totalExpense,
      totalNet: b.sum.totalNet,
      y1Net: b.sum.y1Net,
      yNNet: b.sum.yNNet,
      breakEven: b.amort.breakEvenLabel,
      paybackMonths: b.amort.simplePaybackMonths,
    }));
  }, [bundles]);

  return (
    <div className="ac-page">
      <header className="hero card-hover">
        <h1>Klima Temizliği İş Planı Hesaplayıcı (Osmaniye)</h1>
        <p className="muted">
          1) Mevsimsellik, 4) Enflasyon, 5) Senaryo karşılaştırma, 6) Grafikler eklendi. Ayarlar tarayıcıda saklanır.
        </p>
      </header>

      <ScenarioBar
        scenarios={state.scenarios}
        activeId={state.activeScenarioId}
        compareMode={compareMode}
        status={status}
        onSelect={setActiveScenarioId}
        onRename={renameScenario}
        onAdd={addScenario}
        onDuplicate={duplicateScenario}
        onDelete={deleteScenario}
        onToggleCompare={setCompareMode}
        onExport={onExport}
        onImportClick={onImportClick}
        onReset={onReset}
      />

      <input
        ref={importRef}
        type="file"
        accept="application/json"
        style={{ display: "none" }}
        onChange={(e) => onImportFile(e.target.files?.[0] ?? null)}
      />

      {compareMode ? (
        <CompareTable rows={compareRows} activeId={state.activeScenarioId} onSelect={setActiveScenarioId} />
      ) : null}

      <div className="grid-2">
        <InputsPanel plan={activePlan} onPatch={updateActivePlan} />

        <div className="stack">
          <SeasonalityEditor
            plan={activePlan}
            onChangeMonth={(i, v) => {
              const next = Array.from({ length: 12 }, (_, idx) => activePlan.seasonalityMonthly?.[idx] ?? 1);
              next[i] = v;
              updateActivePlan({ seasonalityMonthly: next });
            }}
            onSetAll={(arr) => updateActivePlan({ seasonalityMonthly: arr })}
          />

          <BigShareEditor
            plan={activePlan}
            onChange={(yearIndex0, v) => {
              const next = Array.from({ length: activePlan.years }, (_, idx) => activePlan.bigShareByYear?.[idx] ?? 0);
              next[yearIndex0] = v;
              updateActivePlan({ bigShareByYear: next });
            }}
          />

          <EquipExtraEditor
            plan={activePlan}
            onChange={(yearIndex0, v) => {
              const next = Array.from({ length: activePlan.years }, (_, idx) => activePlan.equipExtraByYear?.[idx] ?? 0);
              next[yearIndex0] = v;
              updateActivePlan({ equipExtraByYear: next });
            }}
          />
        </div>
      </div>

      <StartupKitTable plan={activePlan} onPatch={updateActivePlan} />

      <AmortPanel amort={activeBundle.amort} />

      <section className="card card-hover">
        <h2 className="h2">Grafikler</h2>
        <div className="chart-grid">
          <MultiLineChart
            title="Yıllık Net Kâr"
            tooltip="Her senaryo için yıllık net kâr."
            labels={yearLabels}
            series={yearlyNetSeries}
          />
          <MultiLineChart
            title="Kümülatif Net"
            tooltip="Her senaryo için kümülatif net (nakit birikimi)."
            labels={yearLabels}
            series={cumulativeSeries}
          />
          <BarChart
            title="Yıl-1 Aylık Net (Aktif senaryo)"
            tooltip="Mevsimsellik + tek seferlik giderlerin Ocak’a yazılması etkisini gösterir."
            labels={y1Monthly.labels}
            values={y1Monthly.values}
          />
        </div>
      </section>

      <div className="grid-2">
        <CostTable rows={activeBundle.res.costRows} />
        <PnLTable rows={activeBundle.res.pnlRows} />
      </div>

      <footer className="footer">
        <div className="muted">Not: Bu hesaplayıcı nakit akış mantığıyla tahmini projeksiyon üretir; resmi vergi/ruhsat yükümlülüklerini kapsamaz.</div>
      </footer>
    </div>
  );
}
