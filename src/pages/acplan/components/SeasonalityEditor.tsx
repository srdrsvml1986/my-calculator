// src/pages/acplan/components/SeasonalityEditor.tsx
import React from "react";
import type { PlanInputs } from "../../../lib/localDb";
import { Info } from "./common";
import { defaultSeasonalityBalanced, defaultSeasonalityOsmaniye, normalizeSeasonality } from "../calc";

export function SeasonalityEditor(props: {
  plan: PlanInputs;
  onChangeMonth: (i: number, v: number) => void;
  onSetAll: (arr: number[]) => void;
}) {
  const { plan, onChangeMonth, onSetAll } = props;
  const { raw, norm } = normalizeSeasonality(plan.seasonalityMonthly);

  return (
    <section className="card card-hover">
      <div className="row-head">
        <h2 className="h2">Mevsimsellik</h2>
        <div className="row-actions">
          <button className="btn ghost" onClick={() => onSetAll(defaultSeasonalityBalanced())}>
            Dengeli (1.0)
          </button>
          <button className="btn ghost" onClick={() => onSetAll(defaultSeasonalityOsmaniye())}>
            Osmaniye preset
          </button>
        </div>
      </div>

      <p className="muted">
        Ay katsayıları <b>ortalaması 1</b> olacak şekilde normalize edilerek kullanılır.{" "}
        <Info text="Örn: Temmuz 1.6 ise o ay iş adedi bazın %60 üstüne çıkar." />
      </p>

      <div className="season-grid">
        {raw.map((v, i) => (
          <div key={i} className="season-item">
            <div className="season-label">
              <span>{["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"][i]}</span>
              <span className="badge" title="Normalize edilmiş katsayı">
                {norm[i].toFixed(2)}×
              </span>
            </div>
            <input
              type="number"
              step={0.05}
              min={0.1}
              value={v}
              onChange={(e) => onChangeMonth(i, Math.max(0.1, Number(e.target.value)))}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
