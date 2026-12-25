# Fatura Takibi

Elektrik, doğal gaz ve su faturalarını okuma tarihleri arasındaki günlere böler ve Home Assistant Enerji panosuna yazar.

- İlk okuma günü sayılır, son okuma günü sayılmaz. Her güne eşit pay düşer; bu ölçüm değil, ortalamadır.
- Kenar çubuğundaki **Fatura Takibi** panelinden fatura eklenir, düzeltilir, silinir; CSV aktarılır ve dışa alınır.
- Deneme dosyası: depodaki `examples/fatura-ornek.csv` (uydurma veriler). Denedikten sonra faturaları panelden silin.

## Enerji panosu

**Genel** sekmesindeki **Enerji panosuna ekle** düğmesi ne yapacağını önce listeler, onaydan sonra yapar:

- Elektrik, doğal gaz ve su kaynaklarını maliyetleriyle ekler. Doğal gaz için tek birim seçer (m³ ya da kWh).
- Sizin eklediğiniz kaynaklara dokunmaz. Aynı türden başka kaynak varsa ikisinin toplanacağını söyler.
- Energy Ledger kaynağı bulunan türler için eski kaynağı korur ve aynı faturaları tekrar toplamaz. Geçiş sırasında
  faturaları doğruladıktan sonra Enerji panosu ayarlarından eski kaynağı ilgili `fatura:` istatistikleriyle değiştirin.

Elle eklemek isterseniz istatistikler: `fatura:electricity_kwh`, `fatura:electricity_cost`, `fatura:gas_kwh`
(ya da `fatura:gas_m3`), `fatura:gas_cost`, `fatura:water_m3`, `fatura:water_cost`.

## Sensörler

Her tür için son fatura tutarı, günlük ortalama (en yeni faturaya göre) ve son okuma tarihi. Fatura yoksa
“bilinmiyor” olur. Örneğin “45 gündür elektrik faturası girilmedi” otomasyonu son okuma sensörüyle kurulur.

## CSV

Sütunlar: `fatura_turu;ilk_okuma_tarihi;son_okuma_tarihi;tuketim_miktari;tuketim_birimi;tuketim_bedeli_vergiler_dahil_tl;dogalgaz_enerji_kwh`.
**CSV indir** aynı biçimde yazar; dosya yedek olarak saklanabilir ve geri aktarılabilir.

## Gerekenler

- Home Assistant 2026.10.0 ya da yenisi (denenen sürüm bu).
- Sayılarda binlik nokta kullanmayın: `1850,40` yazın. `1.850` gibi iki türlü okunabilen sayı reddedilir.
- CSV'de ondalık virgül kullanıyorsanız sütunları noktalı virgülle (`;`) ayırın.

## Gizlilik

- Faturalar yalnız Home Assistant'ınızda, `.storage/fatura.bills` dosyasında durur. Entegrasyon dışarıya hiçbir istek göndermez.
- Dosya şifreli değildir; Home Assistant yedeklerine girer.
- Faturalar panelini yalnız yöneticiler açabilir. Ama Enerji panosuna yazılan günlük tüketim ve tutarları ve
  sensörlerdeki son fatura bilgilerini **yönetici olmayan kullanıcılar da görebilir**; bu Home Assistant'ın
  istatistik ve sensörlerinin davranışıdır.
- İndirilen CSV dosyası bütün faturalarınızı içerir ve şifreli değildir; paylaşmayın.
- Her şeyi silmek için önce panelden faturaları silin, sonra entegrasyonu kaldırın. Yalnız kaldırırsanız
  faturalar ve istatistikler durur (yeniden eklerseniz geri gelir).

## Dosya bozulursa

Home Assistant okunamayan dosyayı `.storage/fatura.bills.corrupt.<tarih>` adıyla kenara koyar. Fatura Takibi bu
durumda açılmaz, **Onarımlar**'da uyarı gösterir ve Enerji geçmişine dokunmaz. Yedekten `fatura.bills` dosyasını geri yükleyip `.corrupt`
dosyasını kaldırın. Sıfırdan başlamak istiyorsanız yalnız `.corrupt` dosyasını kaldırmanız yeterli
(ilk kayıtta eski istatistikler silinir).
