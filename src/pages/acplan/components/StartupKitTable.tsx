// src/pages/acplan/components/StartupKitTable.tsx
import type { PlanInputs, StartupItem } from "../../../lib/localDb";
import { Info, Th } from "./common";
import { computeStartupKitTotal, defaultStartupItems, uid } from "../calc";
import { formatCurrency } from "../utils";

export function StartupKitTable(props: {
  plan: PlanInputs;
  onPatch: (patch: Partial<PlanInputs>) => void;
}) {
  const { plan, onPatch } = props;

  const total = computeStartupKitTotal(plan.startupItems);

  function patchItem(id: string, patch: Partial<StartupItem>) {
    const next = (plan.startupItems ?? []).map((it) => (it.id === id ? { ...it, ...patch } : it));
    onPatch({ startupItems: next });
  }
  function addRow() {
    const next = [
      ...(plan.startupItems ?? []),
      { id: uid(), category: "", name: "", qty: 1, unitCost: 0, link: "", include: true } satisfies StartupItem,
    ];
    onPatch({ startupItems: next });
  }
  function removeRow(id: string) {
    onPatch({ startupItems: (plan.startupItems ?? []).filter((x) => x.id !== id) });
  }

  return (
    <section className="card card-hover">
      <div className="row-head">
        <h2 className="h2">
          Başlangıç Ekipman Listesi (Değişken){" "}
          <Info text="Buradaki toplam, 'Ekipman yatırımını listeden al' açıksa Yıl-1 ekipman yatırımına yansır." />
        </h2>

        <div className="row-actions">
          <button className="btn ghost" onClick={() => onPatch({ startupItems: defaultStartupItems() })}>
            Önerilen set
          </button>
          <button className="btn ghost" onClick={addRow}>
            Satır ekle
          </button>
        </div>
      </div>

      <div className="kpi-bar">
        <div className="kpi">
          <div className="kpi-label">Liste Toplamı (dahil)</div>
          <div className="kpi-value">{formatCurrency(total)}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Ekipman yatırım kaynağı</div>
          <div className="kpi-value">{plan.useStartupKit ? "Liste" : "Manuel"}</div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="startup-kit-table">
          <thead>
            <tr>
              <Th label="Dahil" tooltip="Bu satır toplam yatırım hesabına dahil mi?" />
              <Th label="Kategori" tooltip="Makine / Ekipman / El aleti vb." />
              <Th label="Ürün" tooltip="Ekipman adı." />
              <Th label="Adet" tooltip="Kaç adet alınacak?" />
              <Th label="Birim Fiyat" tooltip="1 adet fiyat (TL)." />
              <Th label="Link" tooltip="Satın alma linki (opsiyonel)." />
              <Th label="Satır Toplam" tooltip="Adet x Birim Fiyat (dahil değilse 0)." />
              <Th label="İşlem" tooltip="Satırı sil." />
            </tr>
          </thead>

          <tbody>
            {(plan.startupItems ?? []).map((it) => {
              const rowTotal = it.include ? (it.qty || 0) * (it.unitCost || 0) : 0;
              return (
                <tr key={it.id} className="table-row">
                  <td className="td-center">
                    <input type="checkbox" checked={it.include} onChange={(e) => patchItem(it.id, { include: e.target.checked })} />
                  </td>
                  <td className="td-center">
                    <input value={it.category} onChange={(e) => patchItem(it.id, { category: e.target.value })} />
                  </td>
                  <td className="td-center">
                    <input value={it.name} onChange={(e) => patchItem(it.id, { name: e.target.value })} />
                  </td>
                  <td className="td-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={it.qty}
                      onChange={(e) => patchItem(it.id, { qty: Math.max(0, Math.floor(Number(e.target.value))) })}
                    />
                  </td>
                  <td className="td-center">
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={it.unitCost}
                      onChange={(e) => patchItem(it.id, { unitCost: Math.max(0, Number(e.target.value)) })}
                    />
                  </td>
                  <td className="td-center link-cell">
                    <input value={it.link} placeholder="https://..." onChange={(e) => patchItem(it.id, { link: e.target.value })} />
                    {it.link ? (
                      <a className="link" href={it.link} target="_blank" rel="noreferrer">
                        Aç
                      </a>
                    ) : null}
                  </td>
                  <td className="td-num">{formatCurrency(rowTotal)}</td>
                  <td className="td-center">
                    <button className="btn danger small" onClick={() => removeRow(it.id)}>
                      Sil
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>

          <tfoot>
            <tr>
              <td colSpan={6} className="td-num-strong">
                TOPLAM
              </td>
              <td className="td-num-strong">{formatCurrency(total)}</td>
              <td className="td-num-strong"></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
