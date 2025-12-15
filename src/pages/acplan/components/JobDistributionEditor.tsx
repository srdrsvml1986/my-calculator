// src/pages/acplan/components/JobDistributionEditor.tsx
import type { PlanInputs, JobTypeDistribution } from "../../../lib/localDb";
import { pctFmtTR } from "../format";
import { Info } from "./common";

export function JobDistributionEditor(props: {
  plan: PlanInputs;
  onChange: (yearIndex0: number, dist: JobTypeDistribution) => void;
}) {
  const { plan, onChange } = props;

  return (
    <section className="card card-hover">
      <h2 className="h2">
        İş Türü Dağılımı (Yıl Bazında) <Info text="Her yıl için iş türlerinin yüzdesi (toplamı %100 olmalı)" />
      </h2>

      <div className="year-grid">
        {Array.from({ length: plan.years }).map((_, i) => {
          const dist = plan.jobDistributionByYear?.[i] || {
            splitInner: 0,
            splitInnerOuter: 0,
            salonInner: 0,
            salonInnerOuter: 0,
            ceilingInner: 0,
            ceilingInnerOuter: 0,
          };

          const total =
            dist.splitInner +
            dist.splitInnerOuter +
            dist.salonInner +
            dist.salonInnerOuter +
            dist.ceilingInner +
            dist.ceilingInnerOuter;

          return (
            <div key={i} className="year-item">
              <div className="year-label">
                <span>Yıl {i + 1}</span>
                <span className="badge" style={{ backgroundColor: Math.abs(total - 1.0) > 0.01 ? "#fef3c7" : "#f0fdf4" }}>
                  Toplam: {pctFmtTR.format(total)}
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <label style={{ fontSize: "12px", flex: "1", fontWeight: "700" }}>Split İç:</label>
                  <input
                    type="number"
                    min={0}
                    max={1}
                    step={0.05}
                    style={{ flex: "1" }}
                    value={dist.splitInner}
                    onChange={(e) =>
                      onChange(i, { ...dist, splitInner: Math.min(1, Math.max(0, Number(e.target.value))) })
                    }
                  />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <label style={{ fontSize: "12px", flex: "1", fontWeight: "700" }}>Split İç+Dış:</label>
                  <input
                    type="number"
                    min={0}
                    max={1}
                    step={0.05}
                    style={{ flex: "1" }}
                    value={dist.splitInnerOuter}
                    onChange={(e) =>
                      onChange(i, { ...dist, splitInnerOuter: Math.min(1, Math.max(0, Number(e.target.value))) })
                    }
                  />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <label style={{ fontSize: "12px", flex: "1", fontWeight: "700" }}>Salon İç:</label>
                  <input
                    type="number"
                    min={0}
                    max={1}
                    step={0.05}
                    style={{ flex: "1" }}
                    value={dist.salonInner}
                    onChange={(e) =>
                      onChange(i, { ...dist, salonInner: Math.min(1, Math.max(0, Number(e.target.value))) })
                    }
                  />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <label style={{ fontSize: "12px", flex: "1", fontWeight: "700" }}>Salon İç+Dış:</label>
                  <input
                    type="number"
                    min={0}
                    max={1}
                    step={0.05}
                    style={{ flex: "1" }}
                    value={dist.salonInnerOuter}
                    onChange={(e) =>
                      onChange(i, { ...dist, salonInnerOuter: Math.min(1, Math.max(0, Number(e.target.value))) })
                    }
                  />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <label style={{ fontSize: "12px", flex: "1", fontWeight: "700" }}>Tavan İç:</label>
                  <input
                    type="number"
                    min={0}
                    max={1}
                    step={0.05}
                    style={{ flex: "1" }}
                    value={dist.ceilingInner}
                    onChange={(e) =>
                      onChange(i, { ...dist, ceilingInner: Math.min(1, Math.max(0, Number(e.target.value))) })
                    }
                  />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <label style={{ fontSize: "12px", flex: "1", fontWeight: "700" }}>Tavan İç+Dış:</label>
                  <input
                    type="number"
                    min={0}
                    max={1}
                    step={0.05}
                    style={{ flex: "1" }}
                    value={dist.ceilingInnerOuter}
                    onChange={(e) =>
                      onChange(i, { ...dist, ceilingInnerOuter: Math.min(1, Math.max(0, Number(e.target.value))) })
                    }
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
