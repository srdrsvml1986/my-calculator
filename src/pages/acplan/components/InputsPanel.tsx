// src/pages/acplan/components/InputsPanel.tsx
import type { PlanInputs } from "../../../lib/localDb";
import { Info } from "./common";

function Field(props: {
  label: string;
  tip: string;
  value: number;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
  warn?: string | null;
  onChange: (v: number) => void;
}) {
  const { label, tip, value, step = 1, min, max, suffix, warn, onChange } = props;
  return (
    <div className="field">
      <div className="field-label">
        <span>{label}</span>
        <Info text={tip} />
      </div>
      <div className="field-input">
        <input
          type="number"
          value={Number.isFinite(value) ? value : 0}
          step={step}
          min={min}
          max={max}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        {suffix ? <span className="suffix">{suffix}</span> : null}
      </div>
      {warn ? <div className="warn">{warn}</div> : null}
    </div>
  );
}

export function InputsPanel(props: {
  plan: PlanInputs;
  onPatch: (patch: Partial<PlanInputs>, opts?: { syncYears?: boolean }) => void;
}) {
  const { plan, onPatch } = props;

  const normalPriceWarn = plan.priceNormal > 1000 ? "Uyarı: Normal klima fiyatı 1000 TL üstü." : null;

  return (
    <section className="card card-hover">
      <h2 className="h2">Girdiler</h2>

      <div className="section-title">Süre & İş hacmi</div>

      <Field
        label="Yıl sayısı"
        tip="Projeksiyon süresi. Senaryo karşılaştırmada hepsini aynı yıl sayısına çekmek için 'Tüm senaryolara uygula' mantığı kullanılır."
        value={plan.years}
        step={1}
        min={1}
        max={30}
        suffix="yıl"
        onChange={(v) => onPatch({ years: Math.max(1, Math.floor(v)) }, { syncYears: true })}
      />

      <div className="grid-2">
        <Field
          label="Yıl-1 aylık iş"
          tip="Başlangıçta ayda kaç iş yapacağını varsayıyoruz."
          value={plan.startMonthlyJobs}
          step={1}
          min={0}
          suffix="iş/ay"
          onChange={(v) => onPatch({ startMonthlyJobs: Math.max(0, Math.floor(v)) })}
        />
        <Field
          label="Her yıl aylık artış"
          tip="Senaryo B için +2 olarak istemiştin. Her yıl aylık iş adedine eklenecek artış."
          value={plan.yearlyMonthlyIncrement}
          step={1}
          min={0}
          suffix="iş/ay"
          onChange={(v) => onPatch({ yearlyMonthlyIncrement: Math.max(0, Math.floor(v)) })}
        />
      </div>

      <div className="section-title">Enflasyon / Yıllık artış</div>

      <div className="grid-3">
        <Field
          label="Fiyat artışı"
          tip="Her yıl hizmet fiyatlarının artış oranı (%)."
          value={plan.priceGrowthPctAnnual}
          step={1}
          min={0}
          suffix="%/yıl"
          onChange={(v) => onPatch({ priceGrowthPctAnnual: Math.max(0, v) })}
        />
        <Field
          label="Değişken gider artışı"
          tip="Kimyasal/PPE/yakıt gibi iş başı giderlerin yıllık artışı (%)."
          value={plan.variableCostGrowthPctAnnual}
          step={1}
          min={0}
          suffix="%/yıl"
          onChange={(v) => onPatch({ variableCostGrowthPctAnnual: Math.max(0, v) })}
        />
        <Field
          label="Sabit gider artışı"
          tip="Pazarlama/iletişim/sigorta vb. yıllık giderlerin artışı (%)."
          value={plan.fixedCostGrowthPctAnnual}
          step={1}
          min={0}
          suffix="%/yıl"
          onChange={(v) => onPatch({ fixedCostGrowthPctAnnual: Math.max(0, v) })}
        />
      </div>

      <div className="section-title">Fiyatlar</div>

      <div className="grid-2">
        <Field
          label="Normal klima fiyatı"
          tip="Osmaniye için max 1000 TL istemiştin."
          value={plan.priceNormal}
          step={50}
          min={0}
          suffix="TL"
          warn={normalPriceWarn}
          onChange={(v) => onPatch({ priceNormal: Math.max(0, v) })}
        />
        <Field
          label="Büyük klima fiyatı"
          tip="Salon tipi/kaset/fan-coil gibi büyük işler."
          value={plan.priceBig}
          step={50}
          min={0}
          suffix="TL"
          onChange={(v) => onPatch({ priceBig: Math.max(0, v) })}
        />
      </div>

      <div className="section-title">İş başı değişken giderler</div>

      <div className="grid-3">
        <Field
          label="Kimyasal (Normal)"
          tip="Normal iş başına kimyasal+sarf."
          value={plan.chemNormal}
          step={10}
          min={0}
          suffix="TL/iş"
          onChange={(v) => onPatch({ chemNormal: Math.max(0, v) })}
        />
        <Field
          label="PPE (Normal)"
          tip="PPE = Kişisel Koruyucu Ekipman (eldiven/maske/gözlük)."
          value={plan.ppeNormal}
          step={5}
          min={0}
          suffix="TL/iş"
          onChange={(v) => onPatch({ ppeNormal: Math.max(0, v) })}
        />
        <Field
          label="Yakıt (Normal)"
          tip="Normal iş başı yakıt/ulaşım maliyeti."
          value={plan.fuelNormal}
          step={10}
          min={0}
          suffix="TL/iş"
          onChange={(v) => onPatch({ fuelNormal: Math.max(0, v) })}
        />
      </div>

      <div className="grid-3">
        <Field
          label="Kimyasal (Büyük)"
          tip="Büyük iş başı kimyasal+sarf."
          value={plan.chemBig}
          step={10}
          min={0}
          suffix="TL/iş"
          onChange={(v) => onPatch({ chemBig: Math.max(0, v) })}
        />
        <Field
          label="PPE (Büyük)"
          tip="Büyük iş başı PPE."
          value={plan.ppeBig}
          step={5}
          min={0}
          suffix="TL/iş"
          onChange={(v) => onPatch({ ppeBig: Math.max(0, v) })}
        />
        <Field
          label="Yakıt (Büyük)"
          tip="Büyük iş başı yakıt/ulaşım maliyeti."
          value={plan.fuelBig}
          step={10}
          min={0}
          suffix="TL/iş"
          onChange={(v) => onPatch({ fuelBig: Math.max(0, v) })}
        />
      </div>

      <div className="section-title">Yıllık sabit giderler</div>

      <div className="grid-2">
        <Field
          label="Pazarlama"
          tip="Broşür/ilan vb. yıllık toplam."
          value={plan.marketingAnnual}
          step={100}
          min={0}
          suffix="TL/yıl"
          onChange={(v) => onPatch({ marketingAnnual: Math.max(0, v) })}
        />
        <Field
          label="İletişim"
          tip="Telefon/internet payı yıllık."
          value={plan.commAnnual}
          step={100}
          min={0}
          suffix="TL/yıl"
          onChange={(v) => onPatch({ commAnnual: Math.max(0, v) })}
        />
      </div>

      <div className="grid-2">
        <Field
          label="Sigorta"
          tip="Opsiyonel: ekipman/mesleki risk sigortası payı."
          value={plan.insuranceAnnual}
          step={100}
          min={0}
          suffix="TL/yıl"
          onChange={(v) => onPatch({ insuranceAnnual: Math.max(0, v) })}
        />
        <Field
          label="Diğer"
          tip="Ufak tamir/beklenmeyen giderler."
          value={plan.otherAnnual}
          step={100}
          min={0}
          suffix="TL/yıl"
          onChange={(v) => onPatch({ otherAnnual: Math.max(0, v) })}
        />
      </div>

      <div className="section-title">Ekipman & eğitim</div>

      <div className="grid-2">
        <Field
          label="Ekipman bakım (yıllık)"
          tip="Rutin bakım/yenileme."
          value={plan.equipMaintenanceAnnual}
          step={100}
          min={0}
          suffix="TL/yıl"
          onChange={(v) => onPatch({ equipMaintenanceAnnual: Math.max(0, v) })}
        />
        <Field
          label="Eğitim (Yıl-1)"
          tip="Eğitim/sertifika vb."
          value={plan.trainingYear1}
          step={100}
          min={0}
          suffix="TL"
          onChange={(v) => onPatch({ trainingYear1: Math.max(0, v) })}
        />
      </div>

      <div className="grid-2">
        <div className="field">
          <div className="field-label">
            <span>Ekipman yatırımını listeden al</span>
            <Info text="Açık olursa Yıl-1 ekipman yatırım tutarı 'Başlangıç Ekipman Listesi' toplamından gelir." />
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={plan.useStartupKit}
              onChange={(e) => onPatch({ useStartupKit: e.target.checked })}
            />
            <span>Aktif</span>
          </label>
        </div>

        <Field
          label="Doğrusal amortisman süresi"
          tip="Tablo kaldırıldı. Sadece KPI olarak yıllık amortisman değerini gösterir."
          value={plan.depreciationYears}
          step={1}
          min={1}
          max={plan.years}
          suffix="yıl"
          onChange={(v) => onPatch({ depreciationYears: Math.max(1, Math.floor(v)) })}
        />
      </div>

      <div className="field">
        <div className="field-label">
          <span>Geri ödeme hesabına eğitim dahil</span>
          <Info text="Açık olursa geri ödeme (payback) hesaplarında eğitim maliyeti de başlangıç yatırımına eklenir." />
        </div>
        <label className="check">
          <input
            type="checkbox"
            checked={plan.paybackIncludeTraining}
            onChange={(e) => onPatch({ paybackIncludeTraining: e.target.checked })}
          />
          <span>Aktif</span>
        </label>
      </div>
    </section>
  );
}
