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
} from "./acplan/calc";

import { InputsPanel } from "./acplan/components/InputsPanel";
import { SeasonalityEditor } from "./acplan/components/SeasonalityEditor";
import { EquipExtraEditor } from "./acplan/components/YearArrayEditors";
import { JobDistributionEditor } from "./acplan/components/JobDistributionEditor";
import { StartupKitTable } from "./acplan/components/StartupKitTable";
import { AmortPanel } from "./acplan/components/AmortPanel";
import { CostTable, RevenueTable, PnLTable } from "./acplan/components/Tables";
import { BarChart } from "./acplan/components/Charts";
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

  const plan = normalizePlanInputs(state.plan);

  function updatePlan(patch: Partial<PlanInputs>) {
    setState((prev) => ({
      ...prev,
      plan: normalizePlanInputs({ ...prev.plan, ...patch } as PlanInputs),
    }));
  }

  function onExport() {
    downloadJson("klima-plan.json", state);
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

  // Hesaplama
  const res = useMemo(() => calcPlan(plan), [plan]);
  const amort = useMemo(() => computeAmort(plan, res), [plan, res]);

  const y1Monthly = useMemo(() => {
    const rows = res.monthly.filter((r) => r.year === 1);
    return { labels: rows.map((r) => MONTHS_TR[r.monthIndex]), values: rows.map((r) => r.net) };
  }, [res.monthly]);

  return (
    <div className="ac-page">
      <header className="hero card-hover">
        <h1>Klima Bakım İş Planı Hesaplayıcı</h1>
        <p className="muted">
          Split, Salon Tipi ve Tavan tipi klimalar için iç ve iç+dış ünite bakım planlaması. Ayarlar tarayıcıda saklanır.
        </p>
      </header>

      <section className="card card-hover">
        <div className="scenario-head">
          <div className="scenario-title">Veri Yönetimi</div>
          <div className="scenario-actions">
            <button className="btn ghost" onClick={onExport} title="Planı JSON olarak indir">
              JSON Dışa Aktar
            </button>
            <button className="btn ghost" onClick={onImportClick} title="JSON dosyasından içe al">
              JSON İçe Aktar
            </button>
            <button className="btn" onClick={onReset} title="Varsayılan değerlere dön">
              Varsayılanlar
            </button>
          </div>
        </div>
        {status ? (
          <div className="scenario-rename">
            <span className="status">{status}</span>
          </div>
        ) : null}
      </section>

      <input
        ref={importRef}
        type="file"
        accept="application/json"
        style={{ display: "none" }}
        onChange={(e) => onImportFile(e.target.files?.[0] ?? null)}
      />

      <div className="grid-2">
        <InputsPanel plan={plan} onPatch={updatePlan} />

        <div className="stack">
          <SeasonalityEditor
            plan={plan}
            onChangeMonth={(i, v) => {
              const next = Array.from({ length: 12 }, (_, idx) => plan.seasonalityMonthly?.[idx] ?? 1);
              next[i] = v;
              updatePlan({ seasonalityMonthly: next });
            }}
            onSetAll={(arr) => updatePlan({ seasonalityMonthly: arr })}
          />

          <JobDistributionEditor
            plan={plan}
            onChange={(yearIndex0, dist) => {
              const next = Array.from({ length: plan.years }, (_, idx) => plan.jobDistributionByYear?.[idx]);
              next[yearIndex0] = dist;
              updatePlan({ jobDistributionByYear: next });
            }}
          />

          <EquipExtraEditor
            plan={plan}
            onChange={(yearIndex0, v) => {
              const next = Array.from({ length: plan.years }, (_, idx) => plan.equipExtraByYear?.[idx] ?? 0);
              next[yearIndex0] = v;
              updatePlan({ equipExtraByYear: next });
            }}
          />
        </div>
      </div>

      <StartupKitTable plan={plan} onPatch={updatePlan} />

      <AmortPanel amort={amort} />

      <section className="card card-hover">
        <h2 className="h2">Yıl-1 Aylık Net Kâr Grafiği</h2>
        <div className="chart-grid">
          <BarChart
            title="Yıl-1 Aylık Net"
            tooltip="Mevsimsellik + tek seferlik giderlerin Ocak'a yazılması etkisini gösterir."
            labels={y1Monthly.labels}
            values={y1Monthly.values}
          />
        </div>
      </section>

      <CostTable rows={res.costRows} />

      <RevenueTable rows={res.pnlRows} />

      <PnLTable rows={res.pnlRows} />

      <footer className="footer">
        <div className="muted">
          Not: Bu hesaplayıcı nakit akış mantığıyla tahmini projeksiyon üretir; resmi vergi/ruhsat yükümlülüklerini kapsamaz.
        </div>
      </footer>
    </div>
  );
}
