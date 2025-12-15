# 🌡️ Klima İş Planı Hesaplayıcı

Modern ve kullanıcı dostu bir finansal planlama aracı. Klima bakım işletmeleri için gelir-gider projeksiyonları, amortisman hesaplamaları ve iş planlaması yapmanızı sağlar.

## ✨ Özellikler

### 📊 İş Türü Yönetimi
- **6 Farklı İş Kategorisi**
  - Split Klima (İç Ünite)
  - Split Klima (İç+Dış Ünite)
  - Salon Tipi (İç Ünite)
  - Salon Tipi (İç+Dış Ünite)
  - Tavan Tipi (İç Ünite)
  - Tavan Tipi (İç+Dış Ünite)
- Yıl bazında iş türü dağılımı ayarlama
- Mevsimsellik faktörü ile aylık iş dağılımı

### 💰 Finansal Hesaplamalar
- **Gelir Tablosu**: İş türlerine göre detaylı gelir analizi
- **Maliyet Tablosu**: Değişken ve sabit gider takibi
- **Gelir-Gider-Kâr Tablosu**: Özet finansal durum
- Enflasyon ve büyüme oranları ile projeksiyon
- TL formatında profesyonel para gösterimi

### 🔧 Maliyet Yönetimi
- **Değişken Maliyetler**
  - Kimyasal maliyetler (iç/iç+dış ayrımı)
  - PPE (Kişisel Koruyucu Ekipman)
  - Yakıt/Ulaşım (sabit)
- **Sabit Maliyetler**
  - Pazarlama
  - İletişim
  - Sigorta
  - Ekipman bakımı

### 📈 Amortisman & Geri Ödeme
- Başlangıç yatırım hesaplama
- Basit geri ödeme süresi
- İş başı katkı analizi
- Break-even noktası
- Doğrusal amortisman

### 🛠️ Ekipman Yönetimi
- Detaylı başlangıç ekipman listesi
- Kategori bazlı ekipman takibi
- Satın alma linkleri
- Yıl bazında ek ekipman planlaması

### 💾 Veri Yönetimi
- IndexedDB ile yerel veri saklama
- JSON export/import
- Tarayıcı kapatılsa bile veriler korunur

## 🚀 Kurulum

### Gereksinimler
- Node.js 18+ 
- npm veya yarn

### Adımlar

1. **Projeyi klonlayın**
```bash
git clone <repo-url>
cd my-calculator
```

2. **Bağımlılıkları yükleyin**
```bash
npm install
```

3. **Geliştirme sunucusunu başlatın**
```bash
npm run dev
```

4. **Tarayıcıda açın**
```
http://localhost:5173
```

## 📦 Komutlar

| Komut | Açıklama |
|-------|----------|
| `npm run dev` | Geliştirme sunucusunu başlatır |
| `npm run build` | Production build oluşturur |
| `npm run preview` | Build'i önizler |
| `npm run lint` | ESLint kontrolü yapar |

## 🏗️ Teknoloji Stack

- **Framework**: React 19.2
- **Dil**: TypeScript 5.9
- **Build Tool**: Vite (Rolldown)
- **Router**: React Router DOM 7.10
- **Veritabanı**: IndexedDB (tarayıcı içi)
- **Stil**: Vanilla CSS (CSS Variables)

## 📁 Proje Yapısı

```
my-calculator/
├── src/
│   ├── lib/
│   │   └── localDb.ts          # IndexedDB yönetimi
│   ├── pages/
│   │   ├── AcPlanPage.tsx      # Ana sayfa
│   │   ├── AcPlanPage.css      # Stil dosyası
│   │   └── acplan/
│   │       ├── calc.ts         # Hesaplama mantığı
│   │       ├── utils.ts        # Yardımcı fonksiyonlar
│   │       └── components/     # UI bileşenleri
│   │           ├── InputsPanel.tsx
│   │           ├── Tables.tsx
│   │           ├── AmortPanel.tsx
│   │           ├── JobDistributionEditor.tsx
│   │           └── StartupKitTable.tsx
│   ├── App.tsx                 # Router yapılandırması
│   └── main.tsx                # Giriş noktası
└── package.json
```

## 🎨 Özellik Detayları

### İş Dağılımı
Her yıl için 6 iş türünün yüzdesel dağılımını ayarlayabilirsiniz. Toplam %100 olmalıdır.

### Mevsimsellik
12 aylık mevsimsellik katsayıları ile yıl içindeki iş yoğunluğunu modelleyebilirsiniz.

### Enflasyon
- Fiyat artış oranı (gelirler için)
- Değişken maliyet artış oranı
- Sabit maliyet artış oranı

### Para Formatı
Tüm parasal değerler Türk Lirası formatında gösterilir:
- Binlik ayırıcı: `.`
- Para birimi: `₺`
- Örnek: `₺18.000`

## 🔒 Veri Güvenliği

- Tüm veriler tarayıcınızda yerel olarak saklanır
- Hiçbir veri sunucuya gönderilmez
- IndexedDB kullanılarak güvenli depolama

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'feat: Add amazing feature'`)
4. Push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📝 Lisans

Bu proje özel kullanım içindir.

## 📧 İletişim

Sorularınız için issue açabilirsiniz.

---

**Not**: Bu hesaplayıcı nakit akış mantığıyla tahmini projeksiyon üretir; resmi vergi/ruhsat yükümlülüklerini kapsamaz.
