# Fatura Takibi

*[English below](#english)*

Elektrik, doğal gaz ve su faturalarını kaydeden, her faturayı iki okuma tarihi arasındaki günlere bölüp
Home Assistant **Enerji** panosuna yazan entegrasyon. Sayaç ya da sensör gerekmez.

## Neler yapar

- Fatura ekleme, düzeltme, silme (silinen geri alınabilir); isteğe bağlı abonelik etiketi.
- CSV'den aktarma (neyin ekleneceğini önce listeler) ve CSV olarak yedek alma.
- Tek tuşla Enerji panosuna ekleme; sizin eklediğiniz kaynaklara dokunmaz.
- Aylık tutar grafiği, önceki faturaya ve geçen yılın aynı günlerine göre karşılaştırma.
- Faturasız kalan günler için uyarı.
- Her tür için sensörler: son fatura tutarı, günlük ortalama, son okuma tarihi (otomasyonlarda kullanılabilir).
- Türkçe ve İngilizce; açık ve koyu tema.

## Kurulum

1. Home Assistant 2026.11 veya üzeri için **Ayarlar → Marketplace → Bağlantıdan ekle** bölümünü açın.
2. `https://github.com/trkenankement/fatura-takibi` bağlantısını ekleyin.
3. Marketplace'te **Fatura Takibi**'ni kurun ve Home Assistant'ı yeniden başlatın.
4. **Ayarlar → Cihazlar ve hizmetler → Entegrasyon ekle → Fatura Takibi**.

Home Assistant 2026.10.0 ya da yenisi gerekir.

2026.10 sürümünde aynı adresi HACS **Özel depolar** bölümünde **Entegrasyon** kategorisiyle ekleyebilirsiniz.
Elle kurulum için [sürüm arşivinden](https://github.com/trkenankement/fatura-takibi/releases) `custom_components/fatura` klasörünü Home Assistant'ın `config/custom_components/` dizinine kopyalayın. Home Assistant'ı yeniden başlatıp entegrasyonu ekleyin.

## Kullanım

1. Kenar çubuğundaki **Fatura Takibi** panelinden fatura ekleyin ya da **Aktarım** sekmesinden CSV yükleyin.
2. **Genel** sekmesinde **Enerji panosuna ekle**'ye basıp onaylayın.
3. Enerji panosu bugünü gösterir; faturalarınız için ay ya da yıl aralığını seçin.

Ayrıntılar, gizlilik notları ve CSV kuralları: [custom_components/fatura/README.md](custom_components/fatura/README.md).
Deneme verisi: [examples/fatura-ornek.csv](examples/fatura-ornek.csv).

**Bu depo herkese açıktır. Gerçek faturalarınızı buraya yüklemeyin;** panelden aktarın, Home Assistant'ınızda kalırlar.

## Katkı ve destek

[Katkı rehberi](CONTRIBUTING.md) ve [özel güvenlik bildirimi](SECURITY.md).

## English

A Home Assistant integration for monthly electricity, gas and water bills. Each bill is split evenly over the
days between its two meter readings and written to the **Energy** dashboard. No meter or sensor is needed.

- Add, correct and delete bills (with undo); import and export CSV; optionally distinguish subscriptions.
- One button adds the bills to the Energy dashboard and keeps the sources you set up yourself.
- Monthly cost chart, comparison with the previous bill and the same days last year, warnings for unbilled days.
- Sensors for the last cost, daily average and last reading of each kind. The panel follows your language
  (Turkish or English).

On Home Assistant 2026.11 or newer, open Settings → Marketplace → Add from link and enter
`https://github.com/trkenankement/fatura-takibi`. Install **Fatura Takibi**, restart, then add it under Settings → Devices & services.
On Home Assistant 2026.10, use the same URL as a HACS custom repository in the Integration category.
CSV column names and file values are Turkish; see [the integration notes](custom_components/fatura/README.md) and the
[example file](examples/fatura-ornek.csv).

Minimum supported Home Assistant version: 2026.10.0. For contribution and private security reports see [CONTRIBUTING](CONTRIBUTING.md) and [SECURITY](SECURITY.md). Never upload actual bills or Home Assistant backups to this public repository.
