// src/pages/acplan/components/Tables.tsx
import React from "react";
import { Th } from "./common";
import type { CostRow, PnLRow } from "../calc";

export function CostTable({ rows }: { rows: CostRow[] }) {
  return (
    <section className="card card-hover">
      <h2 className="h2">Maliyet Tablosu</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <Th label="Yıl" tooltip="Projeksiyon yılı." />
              <Th label="Kimyasal&Sarf" tooltip="Kimyasal + sarf toplamı (yıllık)." />
              <Th label="PPE" tooltip="Kişisel Koruyucu Ekipman toplamı (yıllık)." />
              <Th label="Yakıt" tooltip="Yakıt/ulaşım toplamı (yıllık)." />
              <Th label="Pazarlama" tooltip="Yıllık pazarlama gideri." />
              <Th label="İletişim" tooltip="Yıllık iletişim gideri." />
              <Th label="Sigorta" tooltip="Yıllık sigorta gideri." />
              <Th label="Diğer" tooltip="Yıllık diğer giderler." />
              <Th label="Ekipman Bakım" tooltip="Yıllık rutin bakım/yenileme." />
              <Th label="Ekipman Ek" tooltip="O yıldaki ekstra ekipman harcaması." />
              <Th label="Ekipman Yatırım" tooltip="Sadece Yıl-1 başlangıç ekipman yatırımı." />
              <Th label="Eğitim" tooltip="Sadece Yıl-1 eğitim gideri." />
              <Th label="Toplam Gider" tooltip="Bu yılın tüm giderleri toplamı." />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.year} className="table-row">
                <td className="td-center">{r.year}</td>
                <td className="td-num">{r.chem.toFixed(0)}</td>
                <td className="td-num">{r.ppe.toFixed(0)}</td>
                <td className="td-num">{r.fuel.toFixed(0)}</td>
                <td className="td-num">{r.marketing.toFixed(0)}</td>
                <td className="td-num">{r.comm.toFixed(0)}</td>
                <td className="td-num">{r.insurance.toFixed(0)}</td>
                <td className="td-num">{r.other.toFixed(0)}</td>
                <td className="td-num">{r.equipMaintenance.toFixed(0)}</td>
                <td className="td-num">{r.equipExtra.toFixed(0)}</td>
                <td className="td-num">{r.equipInvestment.toFixed(0)}</td>
                <td className="td-num">{r.training.toFixed(0)}</td>
                <td className="td-num-strong">{r.totalExpense.toFixed(0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function PnLTable({ rows }: { rows: PnLRow[] }) {
  return (
    <section className="card card-hover">
      <h2 className="h2">Gelir–Gider–Kâr Tablosu</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <Th label="Yıl" tooltip="Projeksiyon yılı." />
              <Th label="Aylık İş (ort.)" tooltip="O yılın ortalama aylık iş adedi." />
              <Th label="Normal İş" tooltip="Yıl içindeki normal iş adedi." />
              <Th label="Büyük İş" tooltip="Yıl içindeki büyük iş adedi." />
              <Th label="Normal Gelir" tooltip="Normal işlerden yıllık gelir." />
              <Th label="Büyük Gelir" tooltip="Büyük işlerden yıllık gelir." />
              <Th label="Toplam Ciro" tooltip="Toplam gelir." />
              <Th label="Gider" tooltip="Toplam yıllık gider." />
              <Th label="Net Kâr" tooltip="Toplam Ciro - Gider." />
              <Th label="Kümülatif Net" tooltip="Yıllar boyunca biriken net kâr." />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.year} className="table-row">
                <td className="td-center">{r.year}</td>
                <td className="td-center">{r.avgMonthlyJobs.toFixed(1)}</td>
                <td className="td-center">{r.normalJobs.toFixed(0)}</td>
                <td className="td-center">{r.bigJobs.toFixed(0)}</td>
                <td className="td-num">{r.normalRevenue.toFixed(0)}</td>
                <td className="td-num">{r.bigRevenue.toFixed(0)}</td>
                <td className="td-num-strong">{r.totalRevenue.toFixed(0)}</td>
                <td className="td-num">{r.totalExpense.toFixed(0)}</td>
                <td className="td-num-strong">{r.netProfit.toFixed(0)}</td>
                <td className="td-num">{r.cumulativeNet.toFixed(0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
