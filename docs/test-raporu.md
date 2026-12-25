# Fatura Takibi: güvenlik, gizlilik ve çalışma kontrolü

Denenen sürüm: Home Assistant 2026.10.0. Bütün faturalar uydurmadır.

## Bulunan ve düzeltilen hatalar

| # | Sorun | Etki | Durum |
|---|---|---|---|
| 1 | `1,234` gibi üç ondalıklı kayıt yeniden okunamıyordu | Yeniden başlatınca entegrasyon açılmıyordu | Düzeltildi |
| 2 | Sistem saati geri giderse kayıtlı fatura reddediliyordu | Açılmıyordu | Düzeltildi |
| 3 | Bozulan dosya kenara konunca boş açılıyordu | İlk kayıtta Enerji geçmişi silinirdi | Düzeltildi |
| 4 | Tırnaksız ondalık virgüllü CSV sütunları kaydırıyordu | Tutar sessizce yanlış yazılırdı | Reddediliyor |
| 5 | Tüketimde `1.200`, 1,2 sayılıyordu | Sessizce yanlış veri | Reddediliyor |
| 6 | Gazda kWh ile enerji sütunu çelişince biri seçiliyordu | Sessizce yanlış veri | Reddediliyor |
| 7 | Hindistan gibi yarım saatlik dilimlerde hiç istatistik yazılmıyordu | Enerji panosu boş | Düzeltildi |
| 8 | Son faturayı silerken kapanırsa eski istatistik kalıyordu | Silinmiş veri görünürdü | Düzeltildi |
| 9 | İstatistik yazılamazsa "bilinmeyen hata" çıkıyordu | İkinci kez kaydetme denenirdi | Açık mesaj |
| 10 | Çok uzun CSV alanı işlenmeyen hataya yol açıyordu | Belirsiz hata | Düzeltildi |
| 11 | Her kayıtta bütün seriler baştan yazılıyordu | 10 yıllık veride ~20 sn arka plan işi | Yalnız değişen yazılıyor |
| 12 | Excel'in Türkçe (Windows-1254) dosyası bozuk okunuyordu | Aktarım reddedilirdi | Düzeltildi |
| 13 | Önizlemeden sonra yazarken imleç kayboluyordu | Kullanım hatası | Düzeltildi |
| 14 | İlk okuma başarısız olursa ekran "okunuyor"da kalıyordu | Kullanım hatası | Düzeltildi |

## Senaryolar

### Güvenlik ve sızma (hepsi geçti)
1. Yönetici olmayan kullanıcı: listeleme, kaydetme, silme, aktarma reddediliyor; panel yalnız yöneticiye.
2. Girişsiz dosya adresi: yalnız `panel.js`; `../`, `%2e%2e`, `%5c` ile başka dosya okunamıyor.
3. Zararlı girdiler: HTML/JS metni, `1e999`, `NaN`, eksi ve dev sayılar, 100.000 karakterlik tarih, uydurma kimlik, fazladan alan.
4. Hata cevapları gönderilen metni geri yansıtmıyor.
5. Bozuk CSV: boş, 300.000 karakter, yalnız başlık, NUL baytı, dev alan, kapanmayan tırnak.
6. Panelde HTML içeren veri ve hata bilgisi düz metin olarak görünüyor (betik çalışmıyor).
7. Panel ve gerçek sunucu testinde dışarıya istek yok.
8. Depo dosyalarında anahtar/şifre taraması temiz.

### Veri güvenliği
9. Bozuk kayıt biçimleri (8 çeşit): açılmıyor, dosya değiştirilmiyor.
10. Kenara konmuş bozuk dosya: açılmıyor, geçmiş korunuyor (gerçek sunucuda da).
11. İki ekrandan aynı anda çakışan kayıt: yalnız biri kabul ediliyor.
12. Kayıt sürerken yeniden yükleme: kayıt kaybolmuyor.
13. Art arda yeniden yükleme, kaldırıp yeniden ekleme: faturalar duruyor.
14. Yarıda kalan son silme açılışta temizleniyor.
15. İstatistik yazımı hata verirse fatura yine kayıtlı.

### Hesap ve uyumluluk
16. Günlere bölme ve yuvarlama: günlerin toplamı faturaya eşit.
17. Saat dilimleri: İstanbul, Kolkata, Kathmandu, Havana, Chatham.
18. Saat dilimi ve para birimi değişince istatistikler yeniden kuruluyor (tutarlar çevrilmez).
19. Gelecek tarihli kayıtlı fatura yükleniyor.
20. 360 fatura (10 yıl): panel 5 saniyeden kısa sürede cevap veriyor.
21. Yeni fatura yalnız kendi türünün serilerini yazıyor.
22. CSV önizleme, aktarma, aynı dosyayı yeniden aktarma, çakışma reddi.

### Gerçek Home Assistant sunucusunda baştan sona (hepsi geçti)
23. Entegrasyon kurulum ekranından eklendi; ikinci kez eklenemiyor.
24. Panel kenar çubuğunda açıldı, CSV aktarıldı, betik hatası yok.
25. Enerji panosu istatistikleri sorunsuz kabul etti ve günlük çubukları gösterdi.
26. Yeniden başlatma sonrası 7 serinin toplamları aynı.
27. Fatura dosyasının izni `0600`.

### Tarayıcıda panel
28. Türkçe Excel ve UTF-8 dosya, dev dosya reddi, imleç, eski önizlemenin kalkması, hatadan toparlanma, açık/koyu tema.

## 2.0 kontrolleri

Otomatik: 23 hesap testi, 36 Home Assistant testi, tarayıcıda 34 senaryo.

### Gerçek Home Assistant sunucusunda (hepsi geçti)
29. Enerji panosu düğmesi: onaydan önce hiçbir şey yazılmıyor; kullanıcının kaynağı duruyor, eski
    `energy_ledger:` kaynağı listeden çıkıyor; yıl görünümünde tüketim ve tutar toplamları faturalara eşit.
30. Dokuz sensör değerleriyle geliyor; istatistik adları Home Assistant diline göre.
31. İndirilen CSV aynen geri aktarılabiliyor (0 yeni, 0 güncelleme); silme ve geri alma.
32. Yeniden başlatma, bozuk dosya (Onarımlar uyarısı, geçmiş korunuyor), yedekten dönünce istatistikler aynı.
33. Panel açık/koyu temada; telefon genişliğinde yatay taşma yok.

### Tarayıcıda panel (2.0)
34. Grafik ipucu (klavyeyle de), tablo, silme onayı, başarısız geri alma, tahmin satırı, ok tuşlarıyla sekme,
    dışa aktarma, çalışırken dil değişimi, Enerji bilgisi alınamazsa yalnız o kartın gizlenmesi.

## Bilinen sınırlar
- Günlük değerler ölçüm değil, faturanın eşit bölünmüş ortalamasıdır.
- Yönetici olmayanlar Enerji panosundaki ve sensörlerdeki tüketim ve tutarları görebilir.
- Fatura dosyası ve indirilen CSV şifreli değildir.
- Daha eski Home Assistant sürümleri, HACS ile kurulum, telefon uygulaması (CSV indirme dahil) ve ekran
  okuyucu denenmedi.
- Eski Energy Ledger kayıtları taşınmaz.
