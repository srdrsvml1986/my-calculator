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
  onPatch: (patch: Partial<PlanInputs>) => void;
}) {
  const { plan, onPatch } = props;

  return (
    <section className="card card-hover">
      <h2 className="h2">Girdiler</h2>

      <div className="section-title">Süre & İş hacmi</div>

      <Field
        label="Yıl sayısı"
        tip="Projeksiyon süresi (1-30 yıl)."
        value={plan.years}
        step={1}
        min={1}
        max={30}
        suffix="yıl"
        onChange={(v) => onPatch({ years: Math.max(1, Math.floor(v)) })}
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
          tip="Her yıl aylık iş adedine eklenecek artış."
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

      <div className="section-title">Fiyatlar - Split Klima</div>
      <div className="grid-2">
        <Field
          label="Split İç Ünite"
          tip="Split klima iç ünite bakım fiyatı"
          value={plan.priceSplitInner}
          step={50}
          min={0}
          suffix="TL"
          onChange={(v) => onPatch({ priceSplitInner: Math.max(0, v) })}
        />
        <Field
          label="Split İç+Dış Ünite"
          tip="Split klima iç ve dış ünite bakım fiyatı"
          value={plan.priceSplitInnerOuter}
          step={50}
          min={0}
          suffix="TL"
          onChange={(v) => onPatch({ priceSplitInnerOuter: Math.max(0, v) })}
        />
      </div>

      <div className="section-title">Fiyatlar - Salon Tipi Klima</div>
      <div className="grid-2">
        <Field
          label="Salon Tipi İç Ünite"
          tip="Salon tipi klima iç ünite bakım fiyatı"
          value={plan.priceSalonInner}
          step={50}
          min={0}
          suffix="TL"
          onChange={(v) => onPatch({ priceSalonInner: Math.max(0, v) })}
        />
        <Field
          label="Salon Tipi İç+Dış Ünite"
          tip="Salon tipi klima iç ve dış ünite bakım fiyatı"
          value={plan.priceSalonInnerOuter}
          step={50}
          min={0}
          suffix="TL"
          onChange={(v) => onPatch({ priceSalonInnerOuter: Math.max(0, v) })}
        />
      </div>

      <div className="section-title">Fiyatlar - Tavan Tipi Klima</div>
      <div className="grid-2">
        <Field
          label="Tavan İç Ünite"
          tip="Tavan tipi klima iç ünite bakım fiyatı"
          value={plan.priceCeilingInner}
          step={50}
          min={0}
          suffix="TL"
          onChange={(v) => onPatch({ priceCeilingInner: Math.max(0, v) })}
        />
        <Field
          label="Tavan İç+Dış Ünite"
          tip="Tavan tipi klima iç ve dış ünite bakım fiyatı"
          value={plan.priceCeilingInnerOuter}
          step={50}
          min={0}
          suffix="TL"
          onChange={(v) => onPatch({ priceCeilingInnerOuter: Math.max(0, v) })}
        />
      </div>

      <div className="section-title">Kimyasal Maliyetler</div>
      <div className="grid-2">
        <Field
          label="İç Ünite"
          tip="Tüm iç ünite işleri için kimyasal maliyet (Split/Salon/Tavan)"
          value={plan.chemInner}
          step={10}
          min={0}
          suffix="TL/iş"
          onChange={(v) => onPatch({ chemInner: Math.max(0, v) })}
        />
        <Field
          label="İç+Dış Ünite"
          tip="Tüm iç+dış ünite işleri için kimyasal maliyet (Split/Salon/Tavan)"
          value={plan.chemInnerOuter}
          step={10}
          min={0}
          suffix="TL/iş"
          onChange={(v) => onPatch({ chemInnerOuter: Math.max(0, v) })}
        />
      </div>

      <div className="section-title">PPE Maliyetleri</div>
      <div className="grid-2">
        <Field
          label="İç Ünite"
          tip="Tüm iç ünite işleri için PPE (Kişisel Koruyucu Ekipman) maliyet"
          value={plan.ppeInner}
          step={5}
          min={0}
          suffix="TL/iş"
          onChange={(v) => onPatch({ ppeInner: Math.max(0, v) })}
        />
        <Field
          label="İç+Dış Ünite"
          tip="Tüm iç+dış ünite işleri için PPE maliyet"
          value={plan.ppeInnerOuter}
          step={5}
          min={0}
          suffix="TL/iş"
          onChange={(v) => onPatch({ ppeInnerOuter: Math.max(0, v) })}
        />
      </div>

      <div className="section-title">Yakıt Maliyetleri</div>
      <Field
        label="İş Başı Yakıt/Ulaşım"
        tip="Tüm işler için sabit yakıt/ulaşım maliyeti (iş türüne göre değişmez)"
        value={plan.fuelPerJob}
        step={10}
        min={0}
        suffix="TL/iş"
        onChange={(v) => onPatch({ fuelPerJob: Math.max(0, v) })}
      />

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
          tip="Yıllık amortisman değerini gösterir."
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
