// src/pages/acplan/components/CompareTable.tsx
import React from "react";
import type { Scenario } from "../../../lib/localDb";
import { Th } from "./common";

export function CompareTable(props: {
  rows: Array<{
    scenario: Scenario;
    totalRevenue: number;
    totalExpense: number;
    totalNet: number;
    y1Net: number;
    yNNet: number;
    breakEven: string;
    paybackMonths: number | null;
  }>;
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const { rows, activeId, onSelect } = props;

  return (
    <section className="card card-hover">
      <h2 className="h2">Senaryo Karşılaştırma</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <Th label="Senaryo" tooltip="Seçmek için tıkla." />
              <Th label="Toplam Ciro" tooltip="Tüm yılların toplam geliri." />
              <Th label="Toplam Gider" tooltip="Tüm yılların toplam gideri." />
              <Th label="Toplam Net" tooltip="Toplam Ciro - Toplam Gider." />
              <Th label="Yıl-1 Net" tooltip="1. yıl net kâr." />
              <Th label="Son Yıl Net" tooltip="Son yıl net kâr." />
              <Th label="Payback" tooltip="Basit geri ödeme (ay)." />
              <Th label="Break-even" tooltip="Yatırım dahil kümülatif netin 0’ı geçtiği ilk ay." />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.scenario.id}
                className={`table-row clickable ${r.scenario.id === activeId ? "active-row" : ""}`}
                onClick={() => onSelect(r.scenario.id)}
                title="Aktif yapmak için tıkla"
              >
                <td className="td-center">{r.scenario.name}</td>
                <td className="td-num">{r.totalRevenue.toFixed(0)}</td>
                <td className="td-num">{r.totalExpense.toFixed(0)}</td>
                <td className="td-num-strong">{r.totalNet.toFixed(0)}</td>
                <td className="td-num">{r.y1Net.toFixed(0)}</td>
                <td className="td-num">{r.yNNet.toFixed(0)}</td>
                <td className="td-center">{r.paybackMonths == null ? "—" : `${Math.ceil(r.paybackMonths)} ay`}</td>
                <td className="td-center">{r.breakEven}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
