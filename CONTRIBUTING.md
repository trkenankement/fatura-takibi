# Katkı rehberi

## Değişiklik önerme

1. Hata ve özellik talepleri için [issue formunu](https://github.com/trkenankement/fatura-takibi/issues/new/choose) kullanın. Güvenlik bildirimlerini [özel olarak](SECURITY.md) iletin.
2. `dev` dalından `fix/`, `feature/`, `chore/` veya `docs/` ön ekli bir dal açın.
3. Değişiklikleri tamamlayıp ilgili testleri çalıştırın. `dev` dalına pull request açın.
4. İnceleme ve CI tamamlandıktan sonra `dev` dalı `main` ile birleştirilir.

Kişisel faturaları, Home Assistant yedeklerini ve erişim anahtarlarını depoya eklemeyin.

## Testler

```bash
python -m unittest discover -s tests -v
```

Home Assistant uyumluluk testleri Python 3.14 üzerinde desteklenen en düşük Home Assistant sürümü ve CI'da sabitlenen sürüm ile çalıştırılır. Ayrıntılar: [test iş akışı](.github/workflows/tests.yml).

## Sürümleme ve yayın

Sürüm numarası `YIL.SIRA` biçimindedir: `2027.01`, `2027.02`. Yeni yılın ilk sürümü `01` ile başlar. Etiketin başına `v` eklenmez.

- Değişiklikleri `CHANGELOG.md` dosyasındaki `Unreleased` bölümüne ekleyin.
- Yayın hazırlığında aşağıdaki komut bir sonraki sürümü belirler ve manifest ile sürüm notlarını günceller:

```bash
gh api --paginate 'repos/trkenankement/fatura-takibi/releases?per_page=100' --jq '.[] | select(.draft == false and .prerelease == false) | .tag_name' | bash tools/prepare_version.sh
```

- **Actions → Tests → Run workflow** üzerinden `check` (test), `beta` (`dev`) veya `stable` (`main`) seçin. Beta yayınları kararlı sürüm sırasını artırmaz. Yayınlar yalnızca elle başlatılır.

## Önceki sürüme dönme

Home Assistant'ın tam yedeğini alın. **Actions → Rollback package** bölümünde `main` dalını ve dönmek istediğiniz kararlı etiketi seçin. Oluşturulan paketin SHA-256 değerini doğrulayın. Home Assistant'ı durdurduktan sonra mevcut entegrasyon klasörünü yedekleyerek paketi yerleştirin. Veri uyumsuzluğu varsa tam yedeğe dönün.
