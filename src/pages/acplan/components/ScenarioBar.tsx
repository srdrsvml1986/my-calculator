// src/pages/acplan/components/ScenarioBar.tsx
import React from "react";
import type { Scenario } from "../../../lib/localDb";
import { Info } from "./common";

export function ScenarioBar(props: {
  scenarios: Scenario[];
  activeId: string;
  compareMode: boolean;
  status?: string;

  onSelect: (id: string) => void;
  onRename: (id: string, name: string) => void;

  onAdd: () => void;
  onDuplicate: () => void;
  onDelete: () => void;

  onToggleCompare: (v: boolean) => void;

  onExport: () => void;
  onImportClick: () => void;
  onReset: () => void;
}) {
  const {
    scenarios,
    activeId,
    compareMode,
    status,
    onSelect,
    onRename,
    onAdd,
    onDuplicate,
    onDelete,
    onToggleCompare,
    onExport,
    onImportClick,
    onReset,
  } = props;

  const active = scenarios.find((s) => s.id === activeId) ?? scenarios[0];

  return (
    <section className="card card-hover">
      <div className="scenario-head">
        <div className="scenario-title">
          Senaryolar <Info text="A/B/C gibi farklı varsayımları kaydedip karşılaştırabilirsin." />
        </div>

        <div className="scenario-actions">
          <label className="toggle">
            <input type="checkbox" checked={compareMode} onChange={(e) => onToggleCompare(e.target.checked)} />
            <span>Karşılaştırma modu</span>
          </label>

          <button className="btn ghost" onClick={onAdd} title="Yeni senaryo oluştur">
            + Senaryo
          </button>
          <button className="btn ghost" onClick={onDuplicate} title="Aktif senaryoyu kopyala">
            Kopyala
          </button>
          <button className="btn danger" onClick={onDelete} title="Aktif senaryoyu sil (en az 1 senaryo kalır)">
            Sil
          </button>

          <div className="sep" />

          <button className="btn ghost" onClick={onExport} title="Tüm senaryoları JSON indir">
            JSON Dışa Aktar
          </button>
          <button className="btn ghost" onClick={onImportClick} title="JSON içe al">
            JSON İçe Aktar
          </button>
          <button className="btn" onClick={onReset} title="Varsayılan senaryolara dön">
            Varsayılanlar
          </button>
        </div>
      </div>

      <div className="scenario-tabs">
        {scenarios.map((s) => (
          <button
            key={s.id}
            className={`tab ${s.id === activeId ? "active" : ""}`}
            onClick={() => onSelect(s.id)}
            title={s.name}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="scenario-rename">
        <label>
          Aktif senaryo adı <Info text="Bu isim rapor tablolarında ve grafik legend’ında görünür." />
        </label>
        <input value={active?.name ?? ""} onChange={(e) => onRename(activeId, e.target.value)} />
        {status ? <span className="status">{status}</span> : null}
      </div>
    </section>
  );
}
