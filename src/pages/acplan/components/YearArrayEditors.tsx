// src/pages/acplan/components/YearArrayEditors.tsx
import type { PlanInputs } from "../../../lib/localDb";
import { pctFmtTR } from "../format";
import { Info } from "./common";

export function BigShareEditor(props: { plan: PlanInputs; onChange: (yearIndex0: number, v: number) => void }) {
  const { plan, onChange } = props;

  return (
    <section className="card card-hover">
      <h2 className="h2">
        Büyük İş Oranı (Yıl Bazında) <Info text="0..1 arası. 0.10 = %10" />
      </h2>

      <div className="year-grid">
        {Array.from({ length: plan.years }).map((_, i) => {
          const val = plan.bigShareByYear?.[i] ?? 0;
          return (
            <div key={i} className="year-item">
              <div className="year-label">
                <span>Yıl {i + 1}</span>
                <span className="badge">{pctFmtTR.format(val)}</span>
              </div>
              <input
                type="number"
                min={0}
                max={1}
                step={0.05}
                value={val}
                onChange={(e) => onChange(i, Math.min(1, Math.max(0, Number(e.target.value))))}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function EquipExtraEditor(props: { plan: PlanInputs; onChange: (yearIndex0: number, v: number) => void }) {
  const { plan, onChange } = props;

  return (
    <section className="card card-hover">
      <h2 className="h2">
        Ekipman Ek Harcama (Yıl Bazında) <Info text="Örn: 4. yılda 3000 TL gibi." />
      </h2>

      <div className="year-grid">
        {Array.from({ length: plan.years }).map((_, i) => {
          const val = plan.equipExtraByYear?.[i] ?? 0;
          return (
            <div key={i} className="year-item">
              <div className="year-label">
                <span>Yıl {i + 1}</span>
                <span className="badge">{val.toFixed(0)} TL</span>
              </div>
              <input type="number" min={0} step={100} value={val} onChange={(e) => onChange(i, Math.max(0, Number(e.target.value)))} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
