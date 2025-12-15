// src/pages/acplan/components/AmortPanel.tsx
import { Info } from "./common";
import type { Amort } from "../calc";
import { formatCurrency } from "../utils";

export function AmortPanel(props: { amort: Amort }) {
  const a = props.amort;

  return (
    <section className="card card-hover">
      <h2 className="h2">
        Amortisman / Geri Ödeme <Info text="Doğrusal amortisman tablosunu kaldırdık. Burada KPI olarak gösteriyoruz." />
      </h2>

      <div className="kpi-bar">
        <div className="kpi">
          <div className="kpi-label">Başlangıç outlay</div>
          <div className="kpi-value">{formatCurrency(a.initialOutlay)}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Aylık işletme kârı (Yıl-1)</div>
          <div className="kpi-value">{formatCurrency(a.monthlyOperatingProfit)}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Basit geri ödeme</div>
          <div className="kpi-value">{a.simplePaybackMonths == null ? "—" : `${Math.ceil(a.simplePaybackMonths)} ay`}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">İş başı katkı (Yıl-1)</div>
          <div className="kpi-value">{formatCurrency(a.contributionPerJob)}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Gerekli iş adedi</div>
          <div className="kpi-value">{a.jobsToPayback == null ? "—" : `${Math.ceil(a.jobsToPayback)}`}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Break-even</div>
          <div className="kpi-value">{a.breakEvenLabel}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Doğrusal amortisman</div>
          <div className="kpi-value">{formatCurrency(a.annualStraightDep)} / yıl</div>
        </div>
      </div>
    </section>
  );
}
