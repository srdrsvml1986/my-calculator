// src/pages/acplan/components/Tables.tsx
import { Th } from "./common";
import type { CostRow, PnLRow } from "../calc";
import { formatCurrency } from "../utils";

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
                <td className="td-num">{formatCurrency(r.chem)}</td>
                <td className="td-num">{formatCurrency(r.ppe)}</td>
                <td className="td-num">{formatCurrency(r.fuel)}</td>
                <td className="td-num">{formatCurrency(r.marketing)}</td>
                <td className="td-num">{formatCurrency(r.comm)}</td>
                <td className="td-num">{formatCurrency(r.insurance)}</td>
                <td className="td-num">{formatCurrency(r.other)}</td>
                <td className="td-num">{formatCurrency(r.equipMaintenance)}</td>
                <td className="td-num">{formatCurrency(r.equipExtra)}</td>
                <td className="td-num">{formatCurrency(r.equipInvestment)}</td>
                <td className="td-num">{formatCurrency(r.training)}</td>
                <td className="td-num-strong">{formatCurrency(r.totalExpense)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function RevenueTable({ rows }: { rows: PnLRow[] }) {
  return (
    <section className="card card-hover">
      <h2 className="h2">Gelir Tablosu</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <Th label="Yıl" tooltip="Projeksiyon yılı." />
              <Th label="Split İç (Adet)" tooltip="Split klima iç ünite bakım adedi." />
              <Th label="Split İç (Gelir)" tooltip="Split iç ünite geliri." />
              <Th label="Split İç+Dış (Adet)" tooltip="Split klima iç+dış ünite bakım adedi." />
              <Th label="Split İç+Dış (Gelir)" tooltip="Split iç+dış ünite geliri." />
              <Th label="Salon İç (Adet)" tooltip="Salon tipi iç ünite bakım adedi." />
              <Th label="Salon İç (Gelir)" tooltip="Salon iç ünite geliri." />
              <Th label="Salon İç+Dış (Adet)" tooltip="Salon tipi iç+dış ünite bakım adedi." />
              <Th label="Salon İç+Dış (Gelir)" tooltip="Salon iç+dış ünite geliri." />
              <Th label="Tavan İç (Adet)" tooltip="Tavan tipi iç ünite bakım adedi." />
              <Th label="Tavan İç (Gelir)" tooltip="Tavan iç ünite geliri." />
              <Th label="Tavan İç+Dış (Adet)" tooltip="Tavan tipi iç+dış ünite bakım adedi." />
              <Th label="Tavan İç+Dış (Gelir)" tooltip="Tavan iç+dış ünite geliri." />
              <Th label="Toplam Ciro" tooltip="Tüm gelirler toplamı." />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.year} className="table-row">
                <td className="td-center">{r.year}</td>
                <td className="td-center">{r.splitInner.toFixed(0)}</td>
                <td className="td-num">{formatCurrency(r.splitInnerRevenue)}</td>
                <td className="td-center">{r.splitInnerOuter.toFixed(0)}</td>
                <td className="td-num">{formatCurrency(r.splitInnerOuterRevenue)}</td>
                <td className="td-center">{r.salonInner.toFixed(0)}</td>
                <td className="td-num">{formatCurrency(r.salonInnerRevenue)}</td>
                <td className="td-center">{r.salonInnerOuter.toFixed(0)}</td>
                <td className="td-num">{formatCurrency(r.salonInnerOuterRevenue)}</td>
                <td className="td-center">{r.ceilingInner.toFixed(0)}</td>
                <td className="td-num">{formatCurrency(r.ceilingInnerRevenue)}</td>
                <td className="td-center">{r.ceilingInnerOuter.toFixed(0)}</td>
                <td className="td-num">{formatCurrency(r.ceilingInnerOuterRevenue)}</td>
                <td className="td-num-strong">{formatCurrency(r.totalRevenue)}</td>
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
              <Th label="Toplam Ciro" tooltip="Toplam gelir." />
              <Th label="Gider" tooltip="Toplam yıllık gider." />
              <Th label="Net Kâr" tooltip="Toplam Ciro - Gider." />
              <Th label="Aylık Net Kâr" tooltip="Net Kâr / 12 ay." />
              <Th label="Kümülatif Net" tooltip="Yıllar boyunca biriken net kâr." />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const monthlyNetProfit = r.netProfit / 12;
              return (
                <tr key={r.year} className="table-row">
                  <td className="td-center">{r.year}</td>
                  <td className="td-center">{r.avgMonthlyJobs.toFixed(1)}</td>
                  <td className="td-num-strong">{formatCurrency(r.totalRevenue)}</td>
                  <td className="td-num">{formatCurrency(r.totalExpense)}</td>
                  <td className="td-num-strong">{formatCurrency(r.netProfit)}</td>
                  <td className="td-num">{formatCurrency(monthlyNetProfit)}</td>
                  <td className="td-num">{formatCurrency(r.cumulativeNet)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
