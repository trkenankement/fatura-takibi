/* Fatura Takibi panel. Uses Home Assistant theme colours and local assets. */

const STRINGS = {
  tr: {
    tabs: { summary: 'Genel', bills: 'Faturalar', transfer: 'Aktarım' },
    kinds: { gas: 'Doğal gaz', electricity: 'Elektrik', water: 'Su' },
    fields: {
      kind: 'Tür', first_reading: 'İlk okuma', last_reading: 'Son okuma', consumption: 'Tüketim',
      energy: 'Enerji (kWh)', cost: 'Tutar', unit: 'Birim', subscription: 'Abonelik',
    },
    errors: {
      kind: 'Fatura türü tanınmadı.',
      date: 'Tarih okunamadı. Örnek: 31.01.2026',
      period: 'Son okuma ilk okumadan sonra, en çok 366 gün sonra olmalı ve gelecekte olmamalı.',
      unit: 'Birim bu fatura türüne uymuyor.',
      number: 'Geçerli bir sayı yazın, örnek: 1850,40',
      zero_cost: 'Fatura tutarı sıfırdan büyük olmalıdır.',
      ambiguous: 'Sayı iki türlü okunabiliyor. Binlik nokta kullanmayın: 1850 ya da 1,85 yazın.',
      columns: 'Satırda fazla sütun var. Ondalık virgül kullanıyorsanız sütunları noktalı virgülle ayırın.',
      energy: 'Enerji (kWh) sütunu yalnız doğal gaz içindir.',
      conflict: 'Tüketim ile enerji (kWh) birbirini tutmuyor.',
      statistics: 'Kaydedildi, ama Enerji panosuna yazılamadı. Home Assistant günlüğüne bakın.',
      overlap: 'Bu tarihler aynı tür ve aboneliğin başka bir faturasıyla çakışıyor.',
      duplicate: 'Aynı tür, abonelik ve tarihler dosyada iki kez var.',
      subscription: 'Abonelik etiketi en fazla 80 karakter olmalı; harf, sayı, boşluk ve basit ayırıcılar kullanın.',
      subscription_match: 'Etiketsiz ve abonelikli faturalar aynı tarihleri içeriyor. Aktarım seçeneğini belirtin veya CSV etiketlerini kontrol edin.',
      subscription_conflict: 'Bir eski fatura birden fazla abonelikle eşleşiyor. CSV etiketlerini kontrol edin.',
      subscription_mode: 'Abonelik aktarım seçeneği geçersiz.',
      import_stale: 'Aktarımdan önce kayıtlar değişti. Yeniden kontrol edin.',
      header: 'Başlık satırı beklenen sütunlarla eşleşmiyor.',
      csv: 'Dosyada okunacak fatura yok ya da dosya çok büyük.',
      missing: 'Bu fatura artık yok; liste yenilendi.',
      full: 'Kayıt sınırına ulaşıldı.',
      not_loaded: 'Fatura Takibi yüklü değil. Günlüğü kontrol edin.',
    },
    failed: 'İşlem yapılamadı. Bağlantıyı kontrol edin.',
    row: n => `${n}. satır`,
    loading: 'Faturalar okunuyor…',
    none: 'Henüz fatura yok',
    noneHelp: 'Bir fatura ekleyin ya da geçmişinizi CSV dosyasından aktarın.',
    add: 'Fatura ekle', import: 'İçe aktar', edit: 'Düzelt', remove: 'Sil', save: 'Kaydet', cancel: 'Vazgeç',
    days: n => `${n} gün`,
    use: 'Tüketim', daily: 'Günlük ortalama', unitPrice: 'Birim fiyat',
    previous: 'Önceki faturaya göre (günlük)', lastYear: 'Geçen yılın aynı dönemine göre',
    change: (n, less) => `%${n} ${less ? 'az' : 'fazla'}`,
    bills: n => `${n} fatura`,
    gapCount: n => `${n} boşluk`,
    gap: (n, from, to) => `${n} gün faturasız: ${from} – ${to}`,
    dailyLine: (amount, money) => `Günlük ${amount} · ${money}`,
    askRemove: 'Bu fatura silinsin mi?', yesRemove: 'Evet, sil',
    removed: 'Fatura silindi.', undo: 'Geri al', restored: 'Fatura geri alındı.',
    saved: 'Fatura kaydedildi ve günlere bölündü.',
    formAdd: 'Fatura ekle', formEdit: 'Faturayı düzelt',
    firstReading: 'İlk okuma tarihi', lastReading: 'Son okuma tarihi',
    consumption: unit => `Tüketim (${unit})`, cost: 'Tüketim bedeli, vergiler dahil',
    costHelp: 'Eski borç, güvence bedeli ve gecikme zammını tutara eklemeyin.',
    subscriptionLabel: 'Abonelik (isteğe bağlı)', subscriptionPlaceholder: 'Örn. Ev 1', unlabelled: 'Etiketsiz',
    subscriptionHelp: 'Aynı türün farklı aboneliklerini ayırmak için bir etiket kullanın; tek abonelikte boş bırakabilirsiniz.',
    perDay: text => `günde ${text}`,
    chart: 'Aylık fatura tutarı', total: 'Toplam', month: 'Ay', table: 'Tablo olarak göster',
    overview: 'Son faturalar ve dönemsel karşılaştırmalar', chartSubtitle: 'Fatura türlerine göre dağılım',
    distribution: 'Son 12 ay tutar dağılımı', distributionSubtitle: 'Mevcut faturalar',
    distributionMissing: 'Üç fatura türü için tamamlanmış ortak ay bulunamadı.',
    insights: 'Dönem özeti', insightsSubtitle: 'Günlük ve yıllık tüketim karşılaştırmaları',
    dailyUse: 'Önceki fatura (günlük tüketim)', yearlyUse: 'Geçen yıl aynı dönem',
    unchanged: 'Değişmedi', noComparison: 'Karşılaştırma için yeterli veri yok.',
    dailyCompared: change => `Önceki faturaya göre günlük tüketim: ${change}.`,
    yearCompared: change => `Geçen yılın aynı dönemine göre tüketim: ${change}.`,
    visibleTotal: 'Seçili türlerin toplamı', allKinds: 'Tablo tüm fatura türlerini gösterir.',
    partial: '* Ay tamamlanmadı; yalnızca mevcut günlerin tutarı gösteriliyor.', partialTotal: 'Kısmi toplam',
    energyTitle: 'Enerji panosu',
    energyOffer: kinds => `${kinds} Enerji panosuna eklenebilir.`,
    energyOld: 'Enerji panosunda önceki entegrasyondan kalan kaynaklar var.',
    energyAdd: 'Enerji panosuna ekle', energyClean: 'Önceki kaynakları listeden çıkar', energyConfirm: 'Onayla',
    energyWillAdd: kinds => `Eklenecek: ${kinds}. Sizin eklediğiniz diğer kaynaklar olduğu gibi kalır.`,
    energyWillRemove: n => `Listeden çıkarılacak: ${n} önceki entegrasyon kaynağı. İstatistikler korunur.`,
    energyOthers: kinds => `Dikkat: ${kinds} için panoda başka kaynak da var; ikisi toplanır.`,
    energyIncomplete: 'Dikkat: bazı doğal gaz faturalarında m³ ya da kWh eksik; panoda o günler boş kalır.',
    energyDone: 'Enerji panosu güncellendi.', energyPresent: 'Faturalarınız Enerji panosunda.',
    energyOpen: 'Enerji panosunu aç', energyCheck: 'Enerji panosunu kontrol et',
    energyHint: 'Enerji panosu bugünü gösterir; faturalarınız için ay ya da yıl aralığını seçin.',
    importTitle: 'CSV dosyasından aktar', chooseFile: 'Dosya seçin', paste: 'ya da içeriğini yapıştırın',
    check: 'Kontrol et', apply: 'Aktar',
    preview: (total, added, updated) => `${total} fatura okundu: ${added} yeni, ${updated} güncellenecek.`,
    imported: (added, updated) => `${added} fatura eklendi, ${updated} fatura güncellendi.`,
    newRow: 'Yeni', updatedRow: 'Güncellenecek', assignedRow: 'Aboneliğe taşınacak',
    importSubscription: 'Etiketsiz kayıtlarla eşleşme', importProtect: 'Eşleşmeleri koru (karar iste)',
    importAssign: 'Eski faturaları aboneliğe taşı', importSeparate: 'Ayrı fatura olarak ekle',
    importSubscriptionHelp: 'İsteğe bağlı abonelik sütunu eklenebilir. Taşıma, aynı tür ve tarihli eski faturanın kimliğini korur ve CSV değerlerini uygular.',
    more: n => `ve ${n} fatura daha`,
    exportTitle: 'CSV olarak dışa aktar',
    exportHelp: 'Bütün faturalar, buraya geri aktarılabilen biçimde. Yedek için kullanın.',
    download: 'CSV indir', exportText: 'İndirme açılmadıysa bu metni kopyalayın',
  },
  en: {
    tabs: { summary: 'Overview', bills: 'Bills', transfer: 'Transfer' },
    kinds: { gas: 'Gas', electricity: 'Electricity', water: 'Water' },
    fields: {
      kind: 'Type', first_reading: 'First reading', last_reading: 'Last reading', consumption: 'Use',
      energy: 'Energy (kWh)', cost: 'Amount', unit: 'Unit', subscription: 'Subscription',
    },
    errors: {
      kind: 'Unknown bill type.',
      date: 'The date could not be read. Example: 2026-01-31',
      period: 'The last reading must be after the first, at most 366 days later and not in the future.',
      unit: 'The unit does not fit this bill type.',
      number: 'Enter a number, for example 1850.40',
      zero_cost: 'The bill amount must be greater than zero.',
      ambiguous: 'This number can be read two ways. Leave out thousands separators: 1850 or 1.85.',
      columns: 'A row has too many columns. With decimal commas, separate the columns with semicolons.',
      energy: 'The energy (kWh) column is for gas only.',
      conflict: 'Use and energy (kWh) do not agree.',
      statistics: 'Saved, but the Energy dashboard could not be updated. See the Home Assistant log.',
      overlap: 'These dates overlap another bill of the same type and subscription.',
      duplicate: 'The same type, subscription and dates appear twice in the file.',
      subscription: 'A subscription label can have up to 80 characters: letters, digits, spaces and simple separators.',
      subscription_match: 'Unlabelled and labelled bills have the same dates. Select an import option or check the CSV labels.',
      subscription_conflict: 'One legacy bill matches more than one subscription. Check the CSV labels.',
      subscription_mode: 'Invalid subscription import option.',
      import_stale: 'Bills changed before import. Check the file again.',
      header: 'The header row does not have the expected columns.',
      csv: 'No bills to read, or the file is too large.',
      missing: 'This bill no longer exists; the list was reloaded.',
      full: 'The record limit is reached.',
      not_loaded: 'Fatura Takibi is not loaded. Check the log.',
    },
    failed: 'That did not work. Check the connection.',
    row: n => `Line ${n}`,
    loading: 'Reading bills…',
    none: 'No bills yet',
    noneHelp: 'Add a bill or import your history from a CSV file.',
    add: 'Add bill', import: 'Import', edit: 'Edit', remove: 'Delete', save: 'Save', cancel: 'Cancel',
    days: n => `${n} days`,
    use: 'Use', daily: 'Daily average', unitPrice: 'Unit price',
    previous: 'Against the previous bill (per day)', lastYear: 'Against the same days last year',
    change: (n, less) => `${n}% ${less ? 'less' : 'more'}`,
    bills: n => `${n} bills`,
    gapCount: n => `${n} gaps`,
    gap: (n, from, to) => `${n} days without a bill: ${from} – ${to}`,
    dailyLine: (amount, money) => `Per day ${amount} · ${money}`,
    askRemove: 'Delete this bill?', yesRemove: 'Yes, delete',
    removed: 'Bill deleted.', undo: 'Undo', restored: 'Bill restored.',
    saved: 'Bill saved and split into days.',
    formAdd: 'Add bill', formEdit: 'Edit bill',
    firstReading: 'First reading date', lastReading: 'Last reading date',
    consumption: unit => `Use (${unit})`, cost: 'Charge for use, taxes included',
    costHelp: 'Leave out earlier debt, deposits and late fees.',
    subscriptionLabel: 'Subscription (optional)', subscriptionPlaceholder: 'e.g. Home 1', unlabelled: 'Unlabelled',
    subscriptionHelp: 'Use a label to distinguish subscriptions of the same type. Leave it empty for a single subscription.',
    perDay: text => `${text} a day`,
    chart: 'Monthly bill cost', total: 'Total', month: 'Month', table: 'Show as a table',
    overview: 'Latest bills and period comparisons', chartSubtitle: 'Breakdown by bill type',
    distribution: '12-month cost breakdown', distributionSubtitle: 'Available bills',
    distributionMissing: 'No complete common month for all three bill types.',
    insights: 'Period summary', insightsSubtitle: 'Daily and year-over-year consumption comparisons',
    dailyUse: 'Previous bill (daily use)', yearlyUse: 'Same period last year',
    unchanged: 'Unchanged', noComparison: 'Not enough data for a comparison.',
    dailyCompared: change => `Daily use against the previous bill: ${change}.`,
    yearCompared: change => `Use against the same period last year: ${change}.`,
    visibleTotal: 'Total for selected types', allKinds: 'The table shows all bill types.',
    partial: '* Incomplete month; only billed days are shown.', partialTotal: 'Partial total',
    energyTitle: 'Energy dashboard',
    energyOffer: kinds => `${kinds} can be added to the Energy dashboard.`,
    energyOld: 'The Energy dashboard contains sources from a previous integration.',
    energyAdd: 'Add to the Energy dashboard', energyClean: 'Remove previous sources', energyConfirm: 'Confirm',
    energyWillAdd: kinds => `To be added: ${kinds}. Your other sources stay as they are.`,
    energyWillRemove: n => `To be taken off the list: ${n} sources from a previous integration. Their statistics are preserved.`,
    energyOthers: kinds => `Note: the dashboard has another source for ${kinds}; the two add up.`,
    energyIncomplete: 'Note: some gas bills lack m³ or kWh; those days stay empty in the dashboard.',
    energyDone: 'The Energy dashboard was updated.', energyPresent: 'Your bills are in the Energy dashboard.',
    energyOpen: 'Open the Energy dashboard', energyCheck: 'Check Energy dashboard',
    energyHint: 'The dashboard opens on today; pick a month or a year to see your bills.',
    importTitle: 'Import a CSV file', chooseFile: 'Choose a file', paste: 'or paste its contents',
    check: 'Check', apply: 'Import',
    preview: (total, added, updated) => `${total} bills read: ${added} new, ${updated} to update.`,
    imported: (added, updated) => `${added} bills added, ${updated} updated.`,
    newRow: 'New', updatedRow: 'Update', assignedRow: 'Assign to subscription',
    importSubscription: 'Matches with unlabelled bills', importProtect: 'Protect matches (ask)',
    importAssign: 'Assign legacy bills to subscriptions', importSeparate: 'Add separate bills',
    importSubscriptionHelp: 'The abonelik column is optional. Assignment keeps the existing bill ID for the same type and dates and applies the CSV values.',
    more: n => `and ${n} more bills`,
    exportTitle: 'Export as CSV',
    exportHelp: 'All bills, in the format the import reads. Keep it as a backup.',
    download: 'Download CSV', exportText: 'If no download started, copy this text',
  },
};

const KINDS = ['gas', 'electricity', 'water'];
const STACK = ['gas', 'water', 'electricity']; // bottom to top, the colour order checked for contrast
const UNITS = { gas: 'm³', electricity: 'kWh', water: 'm³' };
const CSV_HEADER = 'fatura_turu; ilk_okuma_tarihi; son_okuma_tarihi; tuketim_miktari; tuketim_birimi; '
  + 'tuketim_bedeli_vergiler_dahil_tl; dogalgaz_enerji_kwh';
const subscriptionKey = value => String(value ?? '').normalize('NFKC').trim().toLocaleLowerCase('en-US');

// Load the locally bundled open-source font, without external requests.
const overviewFont = 'Fatura Source Sans 3';
if (typeof FontFace !== 'undefined' && document.fonts) {
  const fontAssets = [
    ['source-sans-3-latin-wght-normal.woff2', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'],
    ['source-sans-3-latin-ext-wght-normal.woff2', 'U+0100-02BA,U+02BD-02C5,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+20C2-20C6,U+20C8-20CC,U+20CE-20CF,U+2113,U+2C60-2C7F,U+A720-A7FF'],
  ];
  for (const [file, unicodeRange] of fontAssets) {
    const font = new FontFace(overviewFont, `url(${new URL(file, import.meta.url).href})`,
      { weight: '200 900', display: 'swap', unicodeRange });
    document.fonts.add(font);
  }
}

const STYLE = `
:host {
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px; --space-5: 24px;
  --round: 12px; --round-small: 10px; --touch: 44px;
  --card: var(--card-background-color, #fff);
  --text: var(--primary-text-color, #212121);
  --muted: color-mix(in srgb, var(--secondary-text-color, #5f5f5f) 80%, var(--text));
  --main: var(--primary-color, #009ac7);
  --strong: color-mix(in srgb, var(--main) 62%, black);
  --link: var(--strong);
  --bad: var(--error-color, #db4437);
  --warn: var(--warning-color, #e8a100);
  --line: 1px solid var(--divider-color, rgb(0 0 0 / 0.12));
  --edge: color-mix(in srgb, var(--text) 28%, transparent);
  --gas: #f47230; --water: #257de0; --electricity: #f2a600;
  display: block; min-height: 100%;
  background: var(--primary-background-color, #fafafa); color: var(--text);
  font: 400 0.9375rem / 1.45 var(--ha-font-family-body, Roboto, "Noto Sans", sans-serif);
  font-variant-numeric: tabular-nums;
}
:host(.dark) {
  --link: color-mix(in srgb, var(--main) 65%, white); color-scheme: dark;
  --gas: #e76624; --water: #338ced; --electricity: #d28e05;
}
* { box-sizing: border-box; }
option { background: var(--card); color: var(--text); }
h1, h2, p { margin: 0; }
h1, h2, b { font-weight: 500; }
h1 { flex: 1; font-size: 1.1875rem; }
h2 { font-size: 1.0625rem; }
.muted { color: var(--muted); font-size: 0.8125rem; }
.big { font-size: 2.125rem; line-height: 1.2; }
.top { position: sticky; top: 0; z-index: 3; background: var(--card); border-bottom: var(--line);
  padding-top: env(safe-area-inset-top); }
.bar, .tabs, main { max-width: 1080px; margin-inline: auto; }
.bar { display: flex; align-items: center; gap: var(--space-2); min-height: 56px; padding: var(--space-1) var(--space-3); }
.tabs { display: flex; }
.tabs button { flex: 1; min-height: 48px; border: 0; border-bottom: 3px solid transparent; border-radius: 0; color: var(--muted); }
.tabs button[aria-selected=true] { border-color: var(--main); color: var(--link); }
main { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-4); }
.columns { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); }
.surface { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); align-content: start;
  padding: var(--space-4); border: var(--line); border-radius: var(--round); background: var(--card); }
.row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-top: var(--space-2); border-top: var(--line); }
.row > :last-child { text-align: right; }
.row.plain { border: 0; padding: 0; flex-wrap: wrap; }
.actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
button, input, select, textarea { font: inherit; color: inherit; }
button { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); min-height: var(--touch);
  padding: var(--space-1) var(--space-4); border: 1px solid var(--edge); border-radius: var(--round-small);
  background: none; font-weight: 500; cursor: pointer; }
button.primary { background: var(--strong); border-color: transparent; color: #fff; }
button.quiet { border-color: transparent; color: var(--link); padding-inline: var(--space-3); }
button.danger { background: color-mix(in srgb, var(--bad) 80%, black); border-color: transparent; color: #fff; }
button:disabled { cursor: default; opacity: 0.45; }
:is(button, input, select, textarea, summary):focus-visible { outline: 3px solid var(--link); outline-offset: 2px; }
input, select, textarea { width: 100%; min-height: var(--touch); padding: var(--space-1) var(--space-2);
  border: 1px solid color-mix(in srgb, var(--text) 45%, transparent); border-radius: var(--round-small); background: var(--card); }
textarea { min-height: 9rem; font-family: monospace; }
label { display: grid; gap: var(--space-1); min-width: 0; font-size: 0.8125rem; color: var(--muted); }
label > * { font-size: 0.9375rem; color: var(--text); }
.fields label { grid-template-rows: 1fr auto; align-items: end; }
.fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr)); gap: var(--space-2); }
.surface.folded { display: block; padding-block: 0; }
summary { display: flex; align-items: center; gap: var(--space-3); min-height: 56px; padding: var(--space-2) 0;
  cursor: pointer; list-style: none; }
summary::-webkit-details-marker { display: none; }
summary::after { content: ""; width: 9px; height: 9px; margin: 0 6px 4px 0; flex: none; border: solid;
  border-width: 0 2px 2px 0; transform: rotate(45deg); }
details[open] > summary::after { margin-bottom: -4px; transform: rotate(225deg); }
.label { display: grid; flex: 1; min-width: 0; }
.value { text-align: right; font-weight: 500; }
.dot { width: 13px; height: 13px; flex: none; border-radius: 4px; background: var(--fill); }
.gas { --fill: var(--gas); } .electricity { --fill: var(--electricity); } .water { --fill: var(--water); }
.bill, .gap { border-top: var(--line); }
.bill .body { display: grid; gap: var(--space-2); padding-bottom: var(--space-3); }
.gap { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) 0; font-size: 0.8125rem; }
.gap::before { content: "!"; display: grid; place-items: center; width: 18px; height: 18px; flex: none;
  border-radius: 50%; border: 2px solid var(--warn); font-weight: 700; font-size: 0.6875rem; }
.notice { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2);
  padding: var(--space-3) var(--space-4); border: 1px solid color-mix(in srgb, var(--tone, var(--main)) 45%, transparent);
  border-radius: var(--round); background: color-mix(in srgb, var(--tone, var(--main)) 12%, var(--card)); }
.notice.error { --tone: var(--bad); }
.list { margin: 0; padding: 0; list-style: none; max-height: 16rem; overflow: auto; }
.list li { display: flex; justify-content: space-between; gap: var(--space-3); padding: var(--space-1) 0;
  border-top: var(--line); font-size: 0.8125rem; }

.legend { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); font-size: 0.8125rem; }
.legend span { display: inline-flex; align-items: center; gap: 6px; }
.chart { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-2); }
.axis { display: flex; flex-direction: column; justify-content: space-between; height: 180px; text-align: right;
  font-size: 0.6875rem; color: var(--muted); line-height: 1; }
.plot { position: relative; }
.grid { position: absolute; inset: 0 0 auto; height: 180px; display: flex; flex-direction: column; justify-content: space-between; }
.grid i { border-top: var(--line); }
.cols { position: relative; display: flex; }
.cols button { flex: 1; min-width: 0; min-height: 0; display: grid; grid-template-rows: 180px auto; justify-items: center;
  gap: var(--space-1); padding: 0; border: 0; border-radius: 4px; font-weight: 400; }
.cols button:hover, .cols button:focus-visible { background: color-mix(in srgb, var(--text) 7%, transparent); }
.stack { display: flex; flex-direction: column-reverse; gap: 2px; width: min(62%, 28px); height: 180px; }
.stack span { background: var(--fill); flex: none; }
.stack span:last-child { border-radius: 4px 4px 0 0; }
.cols small { font-size: 0.6875rem; color: var(--muted); white-space: nowrap; }
@media (max-width: 520px) { .cols small { writing-mode: vertical-rl; transform: rotate(180deg); } }
.tip { position: absolute; top: 0; z-index: 2; width: 13rem; padding: var(--space-2) var(--space-3);
  border: var(--line); border-radius: var(--round-small); background: var(--card); box-shadow: 0 4px 14px rgb(0 0 0 / 0.25);
  font-size: 0.8125rem; pointer-events: none; }
.tip div { display: flex; align-items: center; gap: 6px; }
.tip div > :last-child { margin-left: auto; padding-left: var(--space-2); }
table { width: 100%; border-collapse: collapse; font-size: 0.8125rem; }
th, td { padding: var(--space-1) 0 var(--space-1) var(--space-2); border-top: var(--line); text-align: right; font-weight: 400; }
th:first-child, td:first-child { padding-left: 0; text-align: left; white-space: nowrap; }
thead th { color: var(--muted); }
.scroll { overflow-x: auto; padding-bottom: var(--space-2); }

/* Overview only: compact cards, clearer charts and a measured comparison hierarchy. */
.overview, .overview-header { --round: 7px; --round-small: 6px; font-family: 'Fatura Source Sans 3', var(--ha-font-family-body, Roboto, 'Noto Sans', sans-serif); }
.overview { max-width: 1280px; --tile: #f7f9fb; --track: #e9edf3; --up-bg: #fdeceb; --up-text: #a52222;
  --down-bg: #e8f5ec; --down-text: #21733a; --equal-bg: #eef1f6; --equal-text: #475569; }
.overview-header .bar, .overview-header .tabs { max-width: 1280px; }
:host(.dark) .overview, :host(.dark) .overview-header { --card: #1c2433; --text: #e6eaf2; --muted: #a3aebf;
  --line: 1px solid #313c4f; --link: #82b6f5; --edge: #77849a; --gas: #e97638; --water: #4d9bf2; --electricity: #e1b340;
  --tile: #212b3c; --track: #323d51; --up-bg: #45262b; --up-text: #ffb3b3; --down-bg: #1d3b2a; --down-text: #72cf90;
  --equal-bg: #2d384b; --equal-text: #c3ccda; color: var(--text); background: #141a26; }
.overview h2 { font-size: 1.0625rem; font-weight: 650; }
.overview .big { font-weight: 650; letter-spacing: -.02em; line-height: 1.15; }
.overview .overview-heading { display: flex; gap: var(--space-3); justify-content: space-between; align-items: center; }
.overview .energy-ready { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 14px; padding-block: 10px; }
.overview .energy-copy { flex: 1 1 18rem; }
.overview .energy-copy b { font-weight: 650; }
.overview .period-label { padding: 5px 10px; border: var(--line); border-radius: 6px; background: var(--card); white-space: nowrap; }
.overview .overview-columns { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: var(--space-3); }
.overview .overview-columns.single { grid-template-columns: minmax(0,1fr); }
.overview .overview-columns.double { grid-template-columns: repeat(2,minmax(0,1fr)); }
.overview .utility-heading { display: flex; align-items: center; gap: 9px; }
.overview .card-period { margin-inline-start: auto; font-size: .8125rem; font-weight: 600; color: var(--muted); text-align: end; white-space: nowrap; }
.overview .card-period.current { color: var(--down-text); background: var(--down-bg); border-radius: 4px; padding: 3px 6px; }
.overview .card-period.older { color: var(--up-text); background: var(--up-bg); border-radius: 4px; padding: 3px 6px; }
.overview .utility-icon { color: var(--fill); background: color-mix(in srgb,var(--fill) 15%,transparent); border-radius: 6px;
  display: grid; place-items: center; width: 30px; height: 30px; flex: none; }
.overview .utility-icon svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.overview .metric-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 12px; }
.overview .metric { display: grid; align-content: start; border-left: 2px solid var(--divider-color,#65738a); padding-left: 9px; }
.overview .metric strong { font-size: 1.0625rem; font-weight: 650; overflow-wrap: anywhere; }
.overview .comparison { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }
.overview .delta { font-size: .8125rem; font-weight: 650; text-align: right; border-radius: 4px; padding: 3px 7px; white-space: nowrap; }
.overview .delta.up { color: var(--up-text); background: var(--up-bg); }
.overview .delta.down { color: var(--down-text); background: var(--down-bg); }
.overview .delta.equal { color: var(--equal-text); background: var(--equal-bg); }
.overview .overview-analytics { display: grid; grid-template-columns: minmax(0,2.1fr) minmax(0,1fr); gap: var(--space-3); }
.overview .overview-analytics.distribution-only { grid-template-columns: minmax(0,1fr); }
.overview .legend button { min-height: var(--touch); border-radius: 4px; padding: 4px 9px; font-size: .8125rem; font-weight: 500; }
.overview .legend button[aria-pressed=false] { opacity: .65; text-decoration: line-through; }
.overview .legend button:disabled { opacity: 1; cursor: default; }
.overview .axis, .overview .grid, .overview .stack { height: 208px; }
.overview .cols button { grid-template-rows: 208px auto; }
.overview .stack { width: 30px; }
.overview .distribution-ring { width: 152px; height: 152px; border-radius: 50%; margin-inline: auto; display: grid; place-items: center; padding: 17px; }
.overview .ring-center { background: var(--card); border-radius: 50%; width: 100%; height: 100%; display: grid; place-content: center; text-align: center; }
.overview .ring-center b { font-size: 1.22rem; font-weight: 650; overflow-wrap: anywhere; max-width: 116px; }
.overview .breakdown-row { display: grid; grid-template-columns: minmax(0,1fr) auto minmax(42px,auto); gap: 8px; border-top: var(--line); padding-top: 8px; font-size: .875rem; }
.overview .breakdown-label { display: flex; align-items: center; gap: 7px; min-width: 0; }
.overview .breakdown-row > :last-child { text-align: right; }
.overview .insight-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,15rem),1fr)); gap: var(--space-3); }
.overview .insight { padding: 11px 12px; border: var(--line); border-radius: 5px; background: var(--tile); }
.overview .insight h3 { margin: 0 0 4px; font-size: .9375rem; font-weight: 650; display: flex; align-items: center; gap: 7px; }
.overview .insight p { font-size: .875rem; color: var(--muted); }
@media (max-width: 820px) {
  .overview .overview-columns, .overview .overview-columns.double, .overview .overview-analytics { grid-template-columns: minmax(0,1fr); }
}
@media (max-width: 520px) {
  .overview { padding: 12px; }
  .overview .overview-heading { align-items: flex-start; flex-wrap: wrap; }
  .overview .metric-grid { gap: 8px; }
  .overview .comparison { flex-wrap: wrap; }
  .overview .stack { width: 12px; }
  .overview .axis, .overview .grid, .overview .stack { height: 208px; }
}

.title-tools{display:flex;align-items:center;gap:8px;min-width:0;flex:1}.title-tools h1{flex:none;white-space:nowrap}.title-tools button{min-height:32px;font-size:.8125rem;padding:4px 8px}.overview .breakdown-row{grid-template-columns:minmax(0,1fr) 7rem 3.4rem}.overview .breakdown-row b{text-align:right;white-space:nowrap}.overview .comparison-controls{display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between}.overview .year-controls{display:flex;flex-wrap:wrap;gap:6px}.overview .year-controls button[aria-pressed=true]{background:var(--tile);border-color:var(--link);color:var(--link)}.overview .comparison-controls + .chart{margin-top:16px}.overview .comparison-controls{row-gap:10px}.overview .cols button[data-key^="compare-month-"]{grid-template-columns:minmax(0,1fr)}.overview .year-group{width:90%;height:208px;min-width:0;display:flex;align-items:end;justify-content:center;gap:2px}.overview .year-bar{display:block;width:28%;max-width:22px;border-radius:4px 4px 0 0;background:var(--year);flex:none}.overview .year-bar.missing{height:0;background:transparent}.overview .year-legend{justify-content:center;margin-top:12px}.overview .year-legend .dot{background:var(--year)}.overview .share{margin-top:3px}.overview .waiting{font-size:1.4rem;color:var(--muted)}@media(max-width:520px){.overview .breakdown-row{grid-template-columns:minmax(0,1fr) 6.3rem 3rem}.overview .year-group{gap:1px}.overview .year-bar{width:28%;max-width:10px}.title-tools{gap:3px}.title-tools button{padding-inline:3px}}
.overview .comparison-value { display: flex; flex-direction: column; align-items: flex-end; flex: none; }
.overview .comparison-value small { font-size: .6875rem; }
.overview .breakdown-copy, .overview .tip-copy { display: flex; flex-direction: column; min-width: 0; }
.overview .breakdown-copy small, .overview .tip-copy small { font-size: .6875rem; }
.overview .tip-kind { align-items: flex-start; }
.overview .tip { max-width: 100%; box-sizing: border-box; }
.overview .stack .baseline-marker { flex: none; height: 2px; background: var(--muted); width: 100%; }
.overview .no-data .stack .baseline-marker { width: 7px; height: 7px; align-self: center; border: 1px solid var(--muted); border-radius: 50%; background: transparent; }
.overview .year-bar.partial, .overview .year-bar.future, .overview .year-bar.missing { background: transparent; }
.overview .year-bar.zero-data { border-radius: 0; }

`;

/** A small element builder: h('button.primary', {onclick}, 'text', child). */
function h(tag, props, ...children) {
  const [name, ...classes] = tag.split('.');
  const element = document.createElement(name);
  if (classes.length) element.className = classes.join(' ');
  for (const [key, value] of Object.entries(props ?? {})) {
    if (key.startsWith('aria-') || ['role', 'style', 'scope', 'list'].includes(key)) element.setAttribute(key, value);
    else if (key === 'key') element.dataset.key = value;
    else element[key] = value;
  }
  element.append(...children.flat(Infinity).filter(child => child !== null && child !== false && child !== undefined));
  return element;
}

/** Turkish Excel saves CSV as Windows-1254 unless told otherwise. */
function decode(buffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder('windows-1254').decode(buffer);
  }
}

/** The number a form field holds, or null while it cannot be read one way only. */
function typed(text) {
  const value = String(text ?? '').trim();
  if (/^\d{1,3}(\.\d{3})+,\d{1,6}$/.test(value)) return Number(value.replace(/\./g, '').replace(',', '.'));
  if (/^[1-9]\d{0,2}\.\d{3}$/.test(value) || !/^\d{1,9}([.,]\d{1,6})?$/.test(value)) return null;
  return Number(value.replace(',', '.'));
}

const comma = value => (value ?? '').replace('.', ',');

/** The next round number at or above the largest bar. */
function ceiling(value) {
  if (!(value > 0)) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 2.5, 4, 5, 10].find(step => step * power >= value) * power;
}

const DAY_MS = 86400000;
const MIN_COVERED_DAYS = 7;
const FIELDS = ['cost', 'consumption', 'energy'];

// The storage contract is a nonnegative decimal string with up to six places.
// Split cumulative amounts exactly as Python bills.daily_shares (half-even at
// six decimal places), then subtract. In particular, a zero is still a day
// with data and the sum of all of a bill's daily shares equals the original.
function microUnits(value) {
  if (value === null || value === undefined || value === '') return null;
  const m = String(value).match(/^(\d{1,9})(?:\.(\d{1,6}))?$/);
  return m ? BigInt(m[1]) * 1000000n + BigInt((m[2] ?? '').padEnd(6, '0')) : null;
}

function roundEven(numerator, divisor) {
  const q = numerator / divisor, r = numerator % divisor;
  return q + (2n * r > divisor || (2n * r === divisor && q % 2n === 1n) ? 1n : 0n);
}

function cumulativeMicros(total, dayIndex, days) {
  return roundEven(total * BigInt(dayIndex), BigInt(days));
}

function localIsoDate(date, zone) {
  // Use Home Assistant's calendar, not whichever time zone a browser uses.
  const formatter = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric', month: '2-digit', day: '2-digit', ...(zone ? { timeZone: zone } : {}),
  });
  const parts = Object.fromEntries(formatter.formatToParts(date).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function monthKey(time) { return new Date(time).toISOString().slice(0, 7); }
function monthStart(key) { return Date.parse(key + '-01T00:00:00Z'); }
function nextMonth(time) {
  const d = new Date(time);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
}
function previousMonth(time) {
  const d = new Date(time);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1);
}

function emptyDayMap() { return Object.fromEntries(FIELDS.map(field => [field, new Map()])); }
function amountFromMicros(value) { return Number(value) / 1000000; }
function sumMicros(days, keys = days.keys()) {
  return [...keys].reduce((total, day) => total + (days.get(day) ?? 0n), 0n);
}
// Currency display follows the panel's existing decimal half-up convention.
function centsFromMicros(value) { return Number((value + 5000n) / 10000n); }

/** Calendar months with day-of-month maps for comparisons and unique coverage. */
export function buildMonthlyHistory(bills, today) {
  const todayTime = Date.parse(today + 'T00:00:00Z');
  const currentMonth = monthStart(today.slice(0, 7));
  const anchor = previousMonth(currentMonth);
  const startYear = new Date(anchor).getUTCFullYear() - 2;
  const first = Math.min(Date.UTC(startYear, 0, 1), ...bills.map(bill => monthStart(bill.first_reading.slice(0, 7))));
  const months = new Map();
  for (let time = first; time <= currentMonth; time = nextMonth(time)) {
    months.set(monthKey(time), { month: monthKey(time), days: (nextMonth(time) - time) / DAY_MS, kinds: {} });
  }
  for (const bill of bills) {
    if (!KINDS.includes(bill.kind)) continue;
    const firstDay = Date.parse(bill.first_reading + 'T00:00:00Z');
    const lastDay = Date.parse(bill.last_reading + 'T00:00:00Z');
    const count = (lastDay - firstDay) / DAY_MS;
    if (!Number.isInteger(count) || count < 1 || count > 366) continue;
    const values = Object.fromEntries(FIELDS.map(field => [field, microUnits(bill[field])]));
    if (values.cost === null) continue;
    for (let day = firstDay; day < Math.min(lastDay, todayTime); day += DAY_MS) {
      const month = months.get(monthKey(day));
      if (!month) continue;
      const entry = month.kinds[bill.kind] ??= {
        daily: emptyDayMap(), missing: Object.fromEntries(FIELDS.map(field => [field, new Set()])),
      };
      const index = (day - firstDay) / DAY_MS;
      const dayOfMonth = new Date(day).getUTCDate();
      for (const field of FIELDS) {
        const total = values[field];
        if (total === null) {
          entry.missing[field].add(dayOfMonth);
          continue;
        }
        const share = cumulativeMicros(total, index + 1, count) - cumulativeMicros(total, index, count);
        const days = entry.daily[field];
        days.set(dayOfMonth, (days.get(dayOfMonth) ?? 0n) + share);
      }
    }
  }
  for (const month of months.values()) {
    for (const entry of Object.values(month.kinds)) {
      for (const field of FIELDS) {
        for (const day of entry.missing[field]) entry.daily[field].delete(day);
        const total = sumMicros(entry.daily[field]);
        entry[field] = amountFromMicros(total);
        entry[field + 'Days'] = entry.daily[field].size;
        if (field === 'cost') entry.costCents = centsFromMicros(total);
      }
    }
  }
  return [...months.values()];
}

function matchedChange(current, prior, field) {
  if (!current || !prior) return { value: null, days: 0 };
  const a = current.daily[field], b = prior.daily[field];
  const days = [...a.keys()].filter(day => b.has(day));
  if (days.length < MIN_COVERED_DAYS) return { value: null, days: days.length };
  // Same day-of-month numbers in both periods, hence equal denominators.
  // Month-length differences and leap day cannot inflate either comparison.
  const now = sumMicros(a, days), before = sumMicros(b, days);
  const value = before === 0n ? (now === 0n ? 0 : null) : (Number(now) / Number(before) - 1) * 100;
  return { value, days: days.length };
}

function comparableShare(month, entry) {
  const days = [...entry.daily.cost.keys()];
  if (days.length < MIN_COVERED_DAYS) return null;
  const comparable = KINDS.map(kind => month.kinds[kind]?.daily.cost);
  // A percentage of three categories means all three must have precisely
  // the same covered days. In particular missing data is never set to zero.
  if (comparable.some(map => !map || map.size !== days.length || days.some(day => !map.has(day)))) return null;
  const total = KINDS.reduce((sum, kind) => sum + month.kinds[kind].costCents, 0);
  return total === 0 ? null : entry.costCents / total;
}

class FaturaPanel extends HTMLElement {
  #hass = null;
  #lang = 'tr';
  #data = null;
  #historyCache = null;
  #energy = null; // what adding to the Energy dashboard would do
  #askEnergy = false;
  #tab = 'summary';
  #open = new Set(); // unfolded groups and bills, kept across redraws
  #kind = 'gas'; // offered for a new bill: the one entered last
  #subscription = '';
  #legacyMode = 'protect';
  #form = null; // the bill being added or corrected, as typed
  #confirm = null; // the bill waiting for a yes to be deleted
  #csv = '';
  #preview = null;
  #exported = null;
  #message = null;
  #busy = false;
  #want = null; // where the keyboard should go with the next redraw
  #held = null; // where it was, while that control is disabled or gone
  #narrow = false;
  #chartHidden = new Set();
  #comparisonKind = 'gas';
  #comparisonMode = 'cost';
  #started = false;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  set hass(value) {
    this.#hass = value;
    this.classList.toggle('dark', Boolean(value.themes?.darkMode));
    const menu = this.shadowRoot.querySelector('ha-menu-button');
    if (menu) menu.hass = value;
    const lang = String(value.locale?.language ?? value.language ?? 'tr').startsWith('tr') ? 'tr' : 'en';
    if (!this.#started) {
      this.#started = true;
      this.#lang = lang;
      this.#draw();
      void this.#load();
    } else if (lang !== this.#lang) {
      this.#lang = lang;
      this.#draw();
    }
  }

  set narrow(value) {
    if (value === this.#narrow) return;
    this.#narrow = value;
    if (this.#started) this.#draw();
  }

  get #t() {
    return STRINGS[this.#lang];
  }

  get #locale() {
    return this.#lang === 'tr' ? 'tr-TR' : 'en-GB';
  }

  #number(value, digits = 2) {
    return new Intl.NumberFormat(this.#locale, { maximumFractionDigits: digits }).format(value);
  }

  #money(value, digits) {
    const options = { style: 'currency', currency: this.#data.currency, currencyDisplay: 'narrowSymbol' };
    if (digits !== undefined) Object.assign(options, { minimumFractionDigits: digits, maximumFractionDigits: digits });
    return new Intl.NumberFormat(this.#locale, options).format(value);
  }

  #day(iso) {
    if (this.#lang === 'tr') return iso.split('-').reverse().join('.');
    return this.#date(iso, { day: 'numeric', month: 'short', year: 'numeric' });
  }

  #date(iso, options) {
    return new Intl.DateTimeFormat(this.#locale, { ...options, timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
  }

  #names(kinds) {
    return kinds.map(kind => this.#t.kinds[kind]).join(', ');
  }

  async #fetch() {
    this.#data = await this.#hass.callWS({ type: 'fatura/list' });
  }

  async #fetchEnergy() {
    try {
      this.#energy = await this.#hass.callWS({ type: 'fatura/energy', apply: false });
    } catch {
      this.#energy = null; // the bills remain usable if Energy is unavailable
    }
  }

  async #load() {
    try {
      await this.#fetch();
    } catch (error) {
      this.#fail(error);
    }
    this.#draw();
  }

  async #refresh() {
    try {
      await this.#fetch();
    } catch {
      return; // the command's own error stays on screen
    }
  }

  #fail(error) {
    this.#message = { error };
  }

  /** The text of a message, in the language shown now. */
  #text(message) {
    if (!message.error) return message.text();
    const where = message.error.translation_placeholders ?? {};
    const parts = [
      where.row ? this.#t.row(where.row) : null,
      where.field ? this.#t.fields[where.field] : null,
    ].filter(Boolean);
    const text = this.#t.errors[message.error.code] ?? this.#t.failed;
    return parts.length ? `${parts.join(', ')}: ${text}` : text;
  }

  /** Runs one command; the screen is redrawn before and after. */
  async #send(command, done) {
    if (this.#busy) return;
    this.#busy = true;
    this.#message = null;
    this.#draw();
    try {
      const result = await this.#hass.callWS(command);
      done(result);
      await this.#fetch();
      if (command.type === 'fatura/save' || command.type === 'fatura/delete'
          || (command.type === 'fatura/import' && command.apply)
          || (command.type === 'fatura/energy' && command.apply)) {
        await this.#fetchEnergy();
      }
    } catch (error) {
      this.#fail(error);
      // Saved after all, or gone meanwhile: show what is really stored.
      if (error?.code === 'import_stale') this.#preview = null;
      if (error?.code === 'statistics' || error?.code === 'missing') {
        this.#form = null;
        this.#preview = null;
        await this.#refresh();
      }
    }
    this.#busy = false;
    this.#draw();
  }

  #go(tab) {
    this.#tab = tab;
    this.#form = null;
    this.#confirm = null;
    this.#askEnergy = false;
    this.#exported = null;
    this.#message = null;
    this.#draw();
    void this.#load(); // another device may have changed the bills
  }

  #edit(bill) {
    this.#form = bill
      ? { id: bill.id, kind: bill.kind, subscription: bill.subscription ?? '', first_reading: bill.first_reading,
          last_reading: bill.last_reading, consumption: comma(bill.consumption), energy: comma(bill.energy), cost: comma(bill.cost) }
      : { kind: this.#kind, subscription: this.#subscription,
          first_reading: this.#lastReading(this.#kind, this.#subscription), last_reading: '',
          consumption: '', energy: '', cost: '' };
    this.#tab = 'bills';
    this.#message = null;
    this.#want = 'field-kind';
    this.#draw();
  }

  /** A new bill usually starts on the day the previous one ended. */
  #lastReading(kind, subscription = '') {
    return this.#data.bills.find(bill => bill.kind === kind
      && subscriptionKey(bill.subscription) === subscriptionKey(subscription))?.last_reading ?? '';
  }

  #draw() {
    const active = this.shadowRoot.activeElement;
    const focus = this.#want ?? active?.dataset.key ?? this.#held;
    const cursor = active?.dataset.key === focus && typeof active?.selectionStart === 'number'
      ? [active.selectionStart, active.selectionEnd] : null;
    this.#want = null;

    const menu = this.#narrow && h('ha-menu-button', { hass: this.#hass, narrow: true });
    const keys = Object.keys(this.#t.tabs);
    const move = event => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!step) return;
      const next = keys[(keys.indexOf(this.#tab) + step + keys.length) % keys.length];
      this.#want = `tab-${next}`;
      this.#go(next);
    };
    const tabs = keys.map(key => h('button', {
      role: 'tab', key: `tab-${key}`, 'aria-selected': String(key === this.#tab), onclick: () => this.#go(key),
    }, this.#t.tabs[key]));
    const undo = this.#message?.undo;
    const message = this.#message && h(`div.notice${this.#message.error ? '.error' : ''}`,
      { role: this.#message.error ? 'alert' : 'status' },
      h('span', null, this.#text(this.#message)),
      undo && h('button', { key: 'undo', disabled: this.#busy, onclick: () => this.#restore(undo) }, this.#t.undo));
    const page = !this.#data ? [h('p.muted', null, this.#t.loading)]
      : this.#tab === 'summary' ? this.#summaryTab()
        : this.#tab === 'bills' ? this.#billsTab() : this.#transferTab();
    this.shadowRoot.replaceChildren(
      h('style', null, STYLE),
      h(this.#tab === 'summary' ? 'header.top.overview-header' : 'header.top', null, h('div.bar', null, menu, h('div.title-tools', null, h('h1', null, 'Fatura Takibi'), this.#tab === 'summary' && h('button.quiet', { key: 'energy-open', onclick: () => this.#openEnergy() }, this.#t.energyOpen))),
        h('div.tabs', { role: 'tablist', onkeydown: move }, tabs)),
      h(this.#tab === 'summary' ? 'main.overview' : 'main', null, message, page));

    this.#held = null;
    if (!focus) return;
    const next = this.shadowRoot.querySelector(`[data-key="${window.CSS.escape(focus)}"]`);
    if (!next || next.disabled) {
      if (this.#busy) this.#held = focus;
      return;
    }
    next.focus({ preventScroll: true });
    if (cursor) {
      try { next.setSelectionRange(...cursor); } catch { /* date fields have no cursor */ }
    }
  }

  // Overview

  #monthlyHistory() {
    const today = localIsoDate(new Date(), this.#hass?.config?.time_zone);
    const bills = this.#data.bills;
    if (this.#historyCache?.bills !== bills || this.#historyCache.today !== today) {
      this.#historyCache = { bills, today, months: buildMonthlyHistory(bills, today) };
    }
    return this.#historyCache.months;
  }

  #openEnergy(){window.history.pushState(null,'','/energy');window.dispatchEvent(new CustomEvent('location-changed',{detail:{replace:false}}));}

  #changeText(percent) {
    if (!Number.isFinite(percent)) return null;
    const rounded = Math.round(Math.abs(percent));
    return rounded === 0 ? this.#t.unchanged : this.#t.change(this.#number(rounded, 0), percent < 0);
  }

  #changeBadge(percent) {
    const text = this.#changeText(percent);
    if (text === null) return null;
    const tone = Math.round(Math.abs(percent)) === 0 ? 'equal' : percent < 0 ? 'down' : 'up';
    const arrow = { equal: '=', down: '↓', up: '↑' }[tone];
    return h(`span.delta.${tone}`, null, h('span', { 'aria-hidden': 'true' }, `${arrow} `), text);
  }

  #summaryTab() {
    const t = this.#t, history = this.#monthlyHistory(), tr = this.#lang === 'tr';
    const current = history.at(-1), previousCalendar = history.at(-2);
    if (!this.#data.bills.length) {
      return [h('section.surface', null, h('h2', null, t.none),
        h('p.muted', null, t.noneHelp),
        h('div.actions', null, h('button.primary', { key: 'add', onclick: () => this.#edit(null) }, t.add),
          h('button', { key: 'go-import', onclick: () => this.#go('transfer') }, t.import)))];
    }
    // History graphs always end in the previous calendar month; cards can
    // show this month once seven actual billed days are available.
    const months = history.slice(-13, -1);
    const icons = {
      gas: 'M12 3c1 5 6 7 6 12a6 6 0 1 1-12 0c0-2 1-4 3-6-1 4 1 5 2 5 2-1 3-4 1-11Z',
      electricity: 'm13 2-9 12h7l-1 8 10-12h-7l1-8Z',
      water: 'M12 2c3 5 7 9 7 13a7 7 0 0 1-14 0c0-4 4-8 7-13Z M8 15a4 4 0 0 0 4 4',
    };
    const icon = kind => {
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', icons[kind]);
      svg.append(path);
      return svg;
    };

    const cards = KINDS.map(kind => {
      const available = [...history].reverse().filter(m => m.kinds[kind]);
      const month = available.find(m => m.kinds[kind].costDays >= MIN_COVERED_DAYS) ?? available[0];
      const entry = month?.kinds[kind];
      const sufficient = (entry?.costDays ?? 0) >= MIN_COVERED_DAYS;
      const fresh = sufficient && [current.month, previousCalendar.month].includes(month?.month);
      const periodClass = entry ? (fresh ? '.current' : '.older') : '';
      const status = !entry ? (tr ? 'Veri yok' : 'No data') : !sufficient
        ? (tr ? 'Yetersiz veri' : 'Insufficient data') : fresh
          ? (tr ? 'Güncel dönem' : 'Current period') : (tr ? 'Eski dönem' : 'Older period');
      const monthLabel = month ? this.#date(month.month + '-01', { month: 'long', year: 'numeric' }) : '–';
      const heading = h('h2.utility-heading', null,
        h(`span.utility-icon.${kind}`, { 'aria-hidden': 'true' }, icon(kind)), t.kinds[kind],
        h('span.card-period' + periodClass, { title: status, 'aria-label': `${monthLabel}: ${status}` }, monthLabel));
      if (!entry) return h('section.surface', null, heading, h('div.waiting', null, '–'),
        h('p.muted', null, tr ? 'Fatura kaydı yok' : 'No bills available'));

      const index = history.indexOf(month), previous = history[index - 1], yearAgo = history[index - 12];
      const share = comparableShare(month, entry);
      const percent = share === null ? '–' : new Intl.NumberFormat(this.#locale,
        { style: 'percent', maximumFractionDigits: 1 }).format(share);
      const cost = entry.costCents / 100, full = entry.costDays === month.days;
      const unit = kind === 'electricity' ? 'kWh' : 'm³';
      const field = kind === 'gas' && entry.energyDays === entry.costDays && entry.consumptionDays !== entry.costDays
        ? 'energy' : 'consumption';
      const displayUnit = field === 'energy' ? 'kWh' : unit;
      const amount = entry[field + 'Days'] === entry.costDays ? entry[field] : null;
      const daily = amount !== null ? amount / entry.costDays : null;
      const priceField = kind === 'gas' && entry.energyDays === entry.costDays ? 'energy' : 'consumption';
      const priceUnit = priceField === 'energy' ? 'kWh' : unit;
      const basis = entry[priceField];
      const pc = matchedChange(entry, previous?.kinds[kind], field);
      const yc = matchedChange(entry, yearAgo?.kinds[kind], field);
      const compared = (title, result) => h('div.comparison', null,
        h('span.muted', null, title),
        h('span.comparison-value', { title: tr
          ? `${result.days} ortak gün · ${displayUnit}/gün`
          : `${result.days} matching days · ${displayUnit}/day` },
          this.#changeBadge(result.value) ?? h('span.muted', null, '–'),
          result.value !== null && h('small.muted', null, tr ? `${result.days} gün` : `${result.days} days`)));
      const monthName = this.#date(month.month + '-01', { month: 'long' });
      const shareLabel = tr ? `${monthName} toplamındaki pay` : `Share of ${monthName} total`;
      const shareHint = tr ? 'Üç tür aynı günleri kapsamıyor veya yeterli veri yok.' : 'The three types have different coverage or insufficient data.';
      return h('section.surface', null, heading,
        h('div', null, h('div.big', null, this.#money(cost)),
          h('p.muted.share', { title: share === null ? shareHint : (tr ? 'Üç türün aynı günlerdeki toplamı' : 'Same covered days for all three types') },
            `${shareLabel}: ${percent}`, share === null && h('small', null, tr ? ' · karşılaştırılabilir veri yok' : ' · no comparable data')),
          h('p.muted', null, tr
            ? `${status} · ${full ? 'Tam dönem' : 'Kısmi dönem'} · ${entry.costDays}/${month.days} gün`
            : `${status} · ${full ? 'Complete month' : 'Partial month'} · ${entry.costDays}/${month.days} days`)),
        h('div.metric-grid', null,
          h('div.metric', null, h('span.muted', null, t.use),
            h('strong', null, amount === null ? '–' : `${this.#number(amount)} ${displayUnit}`),
            kind === 'gas' && field !== 'energy' && entry.energyDays === entry.costDays
              ? h('span.muted', null, `${this.#number(entry.energy)} kWh`) : null),
          h('div.metric', null, h('span.muted', null, t.daily),
            h('strong', null, daily === null ? '–' : `${this.#number(daily)} ${displayUnit}`),
            h('span.muted', null, t.perDay(this.#money(entry.cost / entry.costDays))))),
        h('div.row', null, h('span.muted', null, t.unitPrice),
          h('b', null, basis > 0 && entry[priceField + 'Days'] === entry.costDays ? `${this.#money(entry.cost / basis)} / ${priceUnit}` : '–')),
        compared(tr ? 'Önceki ay (günlük tüketim)' : 'Previous month (daily use)', pc),
        compared(tr ? 'Geçen yıl aynı ay (günlük tüketim)' : 'Same month last year (daily use)', yc));
    });
    return [h('div.overview-heading', null, h('h2', null, tr ? 'Son faturalar' : 'Latest bills'),
      h('span.muted', null, tr ? 'Takvim ayı toplamları' : 'Calendar-month totals')),
      h('div.overview-columns', null, cards),
      h('div.overview-analytics', null, this.#chartCard(months), this.#distributionCard(months)),
      this.#comparisonCard(history.slice(0, -1))];
  }

  #distributionCard(months) {
    const t = this.#t, tr = this.#lang === 'tr';
    const expected = months.reduce((sum, month) => sum + month.days, 0);
    const parts = STACK.map(kind => ({
      kind,
      days: months.reduce((sum, month) => sum + (month.kinds[kind]?.costDays ?? 0), 0),
      cents: months.reduce((sum, month) => sum + (month.kinds[kind]?.costCents ?? 0), 0),
    }));
    const total = parts.reduce((sum, item) => sum + item.cents, 0);
    const hasData = parts.some(item => item.days > 0);
    const partial = parts.some(item => item.days < expected);
    let start = 0;
    const stops = parts.filter(item => item.cents > 0).map(item => {
      const end = start + item.cents / total * 100;
      const stop = `var(--${item.kind}) ${start}% ${Math.min(100, end)}%`;
      start = end;
      return stop;
    });
    const background = total > 0 && stops.length ? `conic-gradient(${stops.join(', ')}, var(--track) ${Math.min(100, start)}% 100%)` : 'var(--track)';
    const percentage = item => item.days > 0 && total > 0
      ? new Intl.NumberFormat(this.#locale, { style: 'percent', maximumFractionDigits: 1 }).format(item.cents / total) : '–';
    return h('section.surface', null,
      h('div', null, h('h2', null, t.distribution), h('p.muted', null, tr
        ? (partial ? 'Tüm türler · kayıtlı günler; eksik günler dahil değildir' : 'Tüm türler · tam dönem')
        : (partial ? 'All types · billed days only; missing days excluded' : 'All types · complete period'))),
      h('div.distribution-ring', { style: `background: ${background}` }, h('div.ring-center', null,
        h('span.muted', null, partial ? t.partialTotal : t.total), h('b', null, hasData ? this.#money(total / 100) : '–'))),
      ...parts.map(item => h('div.breakdown-row', { title: tr
        ? `${item.days}/${expected} gün faturalı` : `${item.days}/${expected} billed days` },
        h('span.breakdown-label', null, h(`span.dot.${item.kind}`, { 'aria-hidden': 'true' }),
          h('span.breakdown-copy', null, t.kinds[item.kind],
            item.days < expected && h('small.muted', null, item.days === 0 ? (tr ? 'Veri yok' : 'No data')
              : `${item.days}/${expected} ${tr ? 'gün' : 'days'}`))),
        h('b', null, item.days ? this.#money(item.cents / 100) : '–'), h('span.muted', null, percentage(item)))));
  }

  #energyCard() {
    const t = this.#t;
    const plan = this.#energy;
    if (!plan) return null;
    if (!plan.add.length && !plan.remove.length) {
      if (!plan.present.length) return null;
      const open = () => {
        window.history.pushState(null, '', '/energy');
        window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
      };
      return h('section.surface.energy-ready', null,
        h('div.energy-copy', null, h('p', null, h('b', null, t.energyTitle), ' · ',
          h('span.muted', null, plan.legacy?.length ? t.energyOld : t.energyPresent)),
          h('p.muted', null, t.energyHint)),
        h('button.quiet', { key: 'energy-open', onclick: open }, t.energyOpen));
    }
    const ask = value => {
      this.#askEnergy = value;
      this.#want = value ? 'energy-confirm' : 'energy-add';
      this.#draw();
    };
    const apply = () => void this.#send({ type: 'fatura/energy', apply: true }, () => {
      this.#askEnergy = false;
      this.#message = { text: () => this.#t.energyDone };
    });
    const details = this.#askEnergy && [
      plan.add.length > 0 && h('p', null, t.energyWillAdd(this.#names(plan.add))),
      plan.remove.length > 0 && h('p', null, t.energyWillRemove(plan.remove.length)),
      plan.others.length > 0 && h('p', null, t.energyOthers(this.#names(plan.others))),
      plan.incomplete.length > 0 && h('p', null, t.energyIncomplete),
    ];
    return h('section.surface', null,
      h('h2', null, t.energyTitle),
      h('p.muted', null, plan.add.length ? t.energyOffer(this.#names(plan.add)) : t.energyOld),
      details,
      h('div.actions', null, this.#askEnergy ? [
        h('button.primary', { key: 'energy-confirm', disabled: this.#busy, onclick: apply }, t.energyConfirm),
        h('button', { key: 'energy-cancel', onclick: () => ask(false) }, t.cancel),
      ] : h('button.primary', { key: 'energy-add', onclick: () => ask(true) },
        plan.add.length ? t.energyAdd : t.energyClean)));
  }

  /** Stacked bars of the cost per calendar month, with a tooltip. */
  #chartCard(months) {
    const t = this.#t, tr = this.#lang === 'tr';
    if (!months.length) return null;
    const available = STACK;
    if (available.every(kind => this.#chartHidden.has(kind))) this.#chartHidden.clear();
    const kinds = available.filter(kind => !this.#chartHidden.has(kind));
    const total = month => kinds.reduce((sum, kind) => sum + (month.kinds[kind]?.costCents ?? 0), 0) / 100;
    const hasData = month => kinds.some(kind => month.kinds[kind]?.costDays);
    const incomplete = month => kinds.some(kind => (month.kinds[kind]?.costDays ?? 0) !== month.days);
    const totalLabel = kinds.length === available.length ? t.total : t.visibleTotal;
    const noData = tr ? 'Veri yok' : 'No data';
    const spansYears = months[0].month.slice(0, 4) !== months.at(-1).month.slice(0, 4);
    const top = ceiling(Math.max(...months.map(total)));
    const name = month => this.#date(`${month.month}-01`, { month: 'long', year: 'numeric' }) + (incomplete(month) ? ' *' : '');
    const label = month => !hasData(month) ? noData : `${incomplete(month) ? t.partialTotal : totalLabel} ${this.#money(total(month))}`;

    const tip = h('div.tip', { hidden: true });
    const show = (month, column) => {
      tip.replaceChildren(h('b', null, name(month)),
        ...[...kinds].reverse().map(kind => {
          const entry = month.kinds[kind];
          return h('div.tip-kind', null, h(`span.dot.${kind}`, null),
            h('span.tip-copy', null, t.kinds[kind], h('small.muted', null, entry
              ? `${entry.costDays}/${month.days} ${tr ? 'gün' : 'days'}` : noData)),
            h('span', null, entry ? this.#money(entry.costCents / 100) : '–'));
        }),
        h('div', null, h('span', null, !hasData(month) ? noData : incomplete(month) ? t.partialTotal : totalLabel),
          h('b', null, hasData(month) ? this.#money(total(month)) : '–')));
      tip.hidden = false;
      const room = tip.parentElement.offsetWidth - tip.offsetWidth;
      const after = column.offsetLeft + column.offsetWidth + 4;
      const left = after <= room ? after : column.offsetLeft - tip.offsetWidth - 4;
      tip.style.left = `${Math.max(0, Math.min(left, room))}px`;
    };
    const hide = () => { tip.hidden = true; };

    const columns = months.map(month => {
      const state = !hasData(month) ? '.no-data' : total(month) === 0 ? '.zero-data' : '';
      const column = h('button' + state, {
        type: 'button', key: `month-${month.month}`,
        'aria-label': `${name(month)}: ${label(month)}; ${kinds.map(kind => {
          const e = month.kinds[kind];
          return `${t.kinds[kind]}: ${e ? `${this.#money(e.costCents / 100)}, ${e.costDays}/${month.days}` : noData}`;
        }).join('; ')}`,
        onpointerenter: () => show(month, column), onfocus: () => show(month, column),
        onblur: hide, onclick: () => show(month, column),
        onkeydown: event => { if (event.key === 'Escape') hide(); },
      },
      h('span.stack', null, kinds.filter(kind => (month.kinds[kind]?.costCents ?? 0) > 0).map(kind =>
        h(`span.${kind}`, { style: `height: ${(month.kinds[kind].costCents / 100 / top) * 204}px` })),
        state && h('span.baseline-marker', { 'aria-hidden': 'true' })),
      h('small', null, this.#date(`${month.month}-01`, spansYears ? { month: 'short', year: '2-digit' } : { month: 'short' }) + (incomplete(month) ? '*' : '')));
      return column;
    });
    return h('section.surface', null,
      h('div', null, h('h2', null, t.chart),
        h('p.muted', null, `${this.#date(months[0].month + '-01', { month: 'short', year: 'numeric' })} – ${this.#date(months.at(-1).month + '-01', { month: 'short', year: 'numeric' })}`)),
      h('div.legend', null, available.map(kind => h('button', { type: 'button', key: `legend-${kind}`,
        'aria-pressed': String(kinds.includes(kind)), disabled: kinds.length === 1 && kinds.includes(kind),
        onclick: () => {
          this.#chartHidden[this.#chartHidden.has(kind) ? 'delete' : 'add'](kind);
          this.#draw();
        } }, h(`span.dot.${kind}`, { 'aria-hidden': 'true' }), t.kinds[kind]))),
      h('div.chart', null,
        h('div.axis', { 'aria-hidden': 'true' }, [1, .8, .6, .4, .2, 0].map(fraction => h('span', null, this.#money(top * fraction, top < 5 ? 2 : 0)))),
        h('div.plot', null,
          h('div.grid', { 'aria-hidden': 'true' }, Array.from({ length: 6 }, () => h('i', null))),
          h('div.cols', { onpointerleave: hide }, columns), tip)),
      months.some(incomplete) && h('p.muted', null, t.partial),
      months.some(month => !hasData(month) || total(month) === 0) && h('p.muted', null, tr
        ? '○ Veri yok · — Kayıtlı tutar sıfır' : '○ No data · — Recorded cost is zero'));
  }

  #comparisonCard(history) {
    const t = this.#t, tr = this.#lang === 'tr', kind = this.#comparisonKind, mode = this.#comparisonMode;
    // Exactly three calendar years ending with the previous calendar month's
    // year. In January the latest year is last year; in February it advances.
    const endYear = Number(history.at(-1).month.slice(0, 4));
    const years = [endYear - 2, endYear - 1, endYear].map(String);
    const selected = history.filter(month => years.includes(month.month.slice(0, 4)));
    const volumeAvailable = selected.some(month => month.kinds[kind]?.consumptionDays > 0);
    const field = kind === 'gas' && !volumeAvailable ? 'energy' : 'consumption';
    const unit = field === 'energy' || kind === 'electricity' ? 'kWh' : 'm³';
    const colors = ['#d4c4f4', '#aa91dd', '#8264c3'];
    const rows = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, cells: years.map(year => {
      const item = selected.find(m => m.month === `${year}-${String(i + 1).padStart(2, '0')}`);
      if (!item) return { value: null, state: 'future', days: 0 };
      const entry = item.kinds[kind], metric = mode === 'cost' ? 'cost' : field;
      const days = entry?.[metric + 'Days'] ?? 0;
      if (!days) return { value: null, state: 'missing', days, expected: item.days };
      if (days !== item.days) return { value: null, state: 'partial', days, expected: item.days };
      return { value: mode === 'cost' ? entry.costCents / 100 : entry[field], state: 'complete', days, expected: item.days };
    }) }));
    const top = ceiling(Math.max(1, ...rows.flatMap(row => row.cells.map(cell => cell.value).filter(value => value !== null))));
    const fmt = value => mode === 'cost' ? this.#money(value) : `${this.#number(value)} ${unit}`;
    const stateLabel = cell => cell.state === 'complete' ? fmt(cell.value)
      : cell.state === 'partial' ? (tr ? `Kısmi (${cell.days}/${cell.expected} gün)` : `Partial (${cell.days}/${cell.expected} days)`)
      : cell.state === 'future' ? (tr ? 'Dönem henüz tamamlanmadı' : 'Period not yet ended')
        : (tr ? 'Veri yok' : 'No data');
    const label = row => this.#date(`2000-${String(row.month).padStart(2, '0')}-01`, { month: 'short' });
    const tip = h('div.tip', { hidden: true });
    const show = (row, column) => {
      tip.replaceChildren(h('b', null, label(row)), ...row.cells.map((cell, j) =>
        h('div', null, h('span.dot', { style: `background:${colors[j]}` }), h('span', null, years[j]), h('span', null, stateLabel(cell)))));
      tip.hidden = false;
      const room = tip.parentElement.offsetWidth - tip.offsetWidth;
      const after = column.offsetLeft + column.offsetWidth + 4;
      const left = after <= room ? after : column.offsetLeft - tip.offsetWidth - 4;
      tip.style.left = `${Math.max(0, Math.min(left, room))}px`;
    };
    const hide = () => { tip.hidden = true; };
    const columns = rows.map(row => {
      const column = h('button', { type: 'button', key: `compare-month-${row.month}`,
        'aria-label': `${label(row)}: ${row.cells.map((cell, i) => `${years[i]}: ${stateLabel(cell)}`).join(', ')}`,
        onpointerenter: () => show(row, column), onfocus: () => show(row, column), onblur: hide, onclick: () => show(row, column),
        onkeydown: event => { if (event.key === 'Escape') hide(); }
      }, h('span.year-group', null, row.cells.map((cell, i) =>
        h(`span.year-bar.${cell.state}${cell.value === 0 ? '.zero-data' : ''}`,
          { style: `--year:${colors[i]};height:${cell.value === null ? 0 : cell.value === 0 ? 2 : cell.value / top * 204}px` }))),
      h('small', null, label(row)));
      return column;
    });
    const choose = (value, key) => {
      if (key === 'kind') this.#comparisonKind = value; else this.#comparisonMode = value;
      this.#want = `comparison-${key}-${value}`; this.#draw();
    };
    const table = h('table', null,
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, t.month),
        years.map(year => h('th', { scope: 'col' }, year)))),
      h('tbody', null, rows.map(row => h('tr', null, h('th', { scope: 'row' }, label(row)),
        row.cells.map(cell => h('td', null, stateLabel(cell)))))));
    const body = h('div', null,
      h('div.comparison-controls', null,
        h('div.year-controls', null, KINDS.map(k => h('button', { key: `comparison-kind-${k}`, 'aria-pressed': String(kind === k),
          onclick: () => choose(k, 'kind') }, h(`span.dot.${k}`, { 'aria-hidden': 'true' }), t.kinds[k]))),
        h('div.year-controls', null, [['cost', tr ? 'Tutar' : 'Cost'], ['use', tr ? 'Tüketim' : 'Use']].map(([value, caption]) =>
          h('button', { key: `comparison-mode-${value}`, 'aria-pressed': String(mode === value), onclick: () => choose(value, 'mode') }, caption)))),
      h('div.chart', null,
        h('div.axis', { 'aria-hidden': 'true' }, [1, .8, .6, .4, .2, 0].map(fraction =>
          h('span', null, mode === 'cost' ? this.#money(top * fraction, top < 5 ? 2 : 0) : fmt(top * fraction)))),
        h('div.plot', null, h('div.grid', { 'aria-hidden': 'true' }, Array.from({ length: 6 }, () => h('i', null))),
          h('div.cols', { onpointerleave: hide }, columns), tip)),
      h('div.legend.year-legend', null, years.map((year, j) => h('span', null, h('span.dot', { style: `--year:${colors[j]}`, 'aria-hidden': 'true' }), year))),
      h('p.muted', null, tr ? '* Yalnızca tam aylar karşılaştırılır. Eksik günler sıfır sayılmaz.' : '* Only complete months are compared. Missing days are not zero.'),
      mode === 'use' && kind === 'gas' && h('p.muted', null, tr
        ? `Karşılaştırma birimi: ${unit}. Diğer birimdeki kayıtlar dönüştürülmez.`
        : `Comparison unit: ${unit}. Other units are not converted.`),
      this.#fold('comparison-table', '', h('span.label', null, t.table), h('div.scroll', null, table)));
    return this.#fold('comparison-history', '.surface.folded', h('span.label', null,
      h('b', null, tr ? 'Son üç yılın karşılaştırması' : 'Last three years'), h('span.muted', null, years.join(' · '))), body);
  }

  // Bills

  #billsTab() {
    const t = this.#t;
    if (this.#form) return [this.#formCard()];
    const groups = KINDS.map(kind => this.#group(kind)).filter(Boolean);
    return [
      h('div.actions', null, h('button.primary', { key: 'add', onclick: () => this.#edit(null) }, t.add)),
      groups.length ? groups : h('p.muted', null, t.none),
      h('div.actions', null, h('button.quiet', { key: 'energy-check', disabled: this.#busy,
        onclick: () => void this.#send({ type: 'fatura/energy', apply: false },
          result => { this.#energy = result; }) }, t.energyCheck)),
      this.#energyCard(),
    ];
  }

  /** A part that opens and closes, and stays as the user left it. */
  #fold(key, className, summary, body) {
    return h(`details${className}`, {
      open: this.#open.has(key),
      ontoggle: event => { this.#open[event.target.open ? 'add' : 'delete'](key); },
    }, h('summary', { key: `fold-${key}` }, summary), body);
  }

  #group(kind) {
    const t = this.#t;
    const bills = this.#data.bills.filter(bill => bill.kind === kind);
    if (!bills.length) return null;
    const total = bills.reduce((sum, bill) => sum + Number(bill.cost), 0);
    const gaps = this.#data.gaps.filter(gap => gap.kind === kind);
    const rows = bills.map(bill => {
      // Newest first: a gap sits under the bill that follows it.
      const gap = gaps.find(item => item.to === bill.first_reading
        && subscriptionKey(item.subscription) === subscriptionKey(bill.subscription));
      return [this.#billRow(bill),
        gap && h('div.gap', null, t.gap(gap.days, this.#day(gap.from), this.#day(gap.to)))];
    });
    const count = [t.bills(bills.length), gaps.length && t.gapCount(gaps.length)].filter(Boolean).join(' · ');
    return h('section.surface.folded', null, this.#fold(kind, '', [
      h(`span.dot.${kind}`, null),
      h('span.label', null, h('b', null, t.kinds[kind]), h('span.muted', null, count)),
      h('span.value', null, this.#money(total)),
    ], h('div', null, rows)));
  }

  #billRow(bill) {
    const t = this.#t;
    const amounts = [
      bill.consumption !== null && `${this.#number(Number(bill.consumption), 3)} ${UNITS[bill.kind]}`,
      bill.energy !== null && `${this.#number(Number(bill.energy), 3)} kWh`,
    ].filter(Boolean).join(' · ');
    const asking = this.#confirm === bill.id;
    const ask = value => {
      this.#confirm = value ? bill.id : null;
      this.#want = `${value ? 'no' : 'remove'}-${bill.id}`;
      this.#draw();
    };
    return this.#fold(bill.id, '.bill', [
      h('span.label', null, h('span', null, `${this.#day(bill.first_reading)} – ${this.#day(bill.last_reading)}`),
        (bill.subscription || this.#data.bills.some(other => other.kind === bill.kind && other.subscription))
          && h('span.muted', null, `${t.fields.subscription}: ${bill.subscription || t.unlabelled}`),
        h('span.muted', null, `${t.days(bill.days)} · ${amounts}`)),
      h('span.value', null, this.#money(Number(bill.cost))),
    ], h('div.body', null,
      h('p.muted', null, t.dailyLine(`${this.#number(bill.daily_amount)} ${bill.unit}`, this.#money(bill.daily_cost))
        + (bill.unit_price === null ? '' : ` · ${t.unitPrice} ${this.#money(bill.unit_price)} / ${bill.unit}`)),
      asking && h('p', null, t.askRemove),
      h('div.actions', null, asking ? [
        h('button.danger', { key: `yes-${bill.id}`, disabled: this.#busy, onclick: () => this.#remove(bill) }, t.yesRemove),
        h('button', { key: `no-${bill.id}`, onclick: () => ask(false) }, t.cancel),
      ] : [
        h('button', { key: `edit-${bill.id}`, disabled: this.#busy, onclick: () => this.#edit(bill) }, t.edit),
        h('button.quiet', { key: `remove-${bill.id}`, disabled: this.#busy, onclick: () => ask(true) }, t.remove),
      ])));
  }

  #remove(bill) {
    this.#want = 'undo';
    this.#held = 'undo';
    void this.#send({ type: 'fatura/delete', bill_id: bill.id }, () => {
      this.#confirm = null;
      this.#message = { text: () => this.#t.removed, undo: bill };
    });
  }

  #restore(bill) {
    const data = {
      kind: bill.kind, subscription: bill.subscription ?? '',
      first_reading: bill.first_reading, last_reading: bill.last_reading,
      consumption: comma(bill.consumption), cost: comma(bill.cost),
    };
    if (bill.kind === 'gas') data.energy = comma(bill.energy);
    void this.#send({ type: 'fatura/save', bill: data }, () => {
      this.#message = { text: () => this.#t.restored };
    }).then(() => {
      // Not saved: keep the button, so that one bad connection does not lose the bill.
      const error = this.#message?.error;
      if (error && error.code !== 'statistics') {
        this.#message.undo = bill;
        this.#draw();
      }
    });
  }

  /** "31 days · 4.8 kWh a day · ₺12.30" while the bill is being typed. */
  #estimate() {
    const form = this.#form;
    const days = Math.round((Date.parse(form.last_reading) - Date.parse(form.first_reading)) / 86_400_000);
    if (!(days > 0 && days <= 366)) return '';
    const energy = form.kind === 'gas' ? typed(form.energy) : null;
    const amount = energy ?? typed(form.consumption);
    const unit = energy === null ? UNITS[form.kind] : 'kWh';
    const cost = typed(form.cost);
    const each = [
      amount !== null && `${this.#number(amount / days)} ${unit}`,
      cost !== null && this.#money(cost / days),
    ].filter(Boolean).join(' · ');
    return [this.#t.days(days), each && this.#t.perDay(each)].filter(Boolean).join(' · ');
  }

  #formCard() {
    const t = this.#t;
    const form = this.#form;
    const estimate = h('p', { 'aria-live': 'polite' }, this.#estimate());
    const input = (key, label, props = {}) => h('label', null, label, h('input', {
      name: key, key: `field-${key}`, value: form[key],
      oninput: event => { form[key] = event.target.value; estimate.textContent = this.#estimate(); }, ...props,
    }));
    const kind = h('select', {
      name: 'kind', key: 'field-kind',
      onchange: event => {
        form.kind = event.target.value;
        if (!form.id) {
          form.subscription = '';
          form.first_reading = this.#lastReading(form.kind, form.subscription);
        }
        this.#draw();
      },
    }, KINDS.map(value => h('option', { value, selected: value === form.kind }, t.kinds[value])));
    const save = event => {
      event.preventDefault();
      const { energy, ...bill } = form;
      if (bill.kind === 'gas') bill.energy = energy;
      void this.#send({ type: 'fatura/save', bill }, () => {
        this.#form = null;
        this.#kind = bill.kind;
        this.#subscription = bill.subscription ?? '';
        this.#open.add(bill.kind); // show where it went
        this.#message = { text: () => this.#t.saved };
      });
    };
    const decimal = { inputMode: 'decimal', autocomplete: 'off' };
    const previousSubscription = form.subscription;
    const suggestions = [...new Set(this.#data.bills.filter(bill => bill.kind === form.kind && bill.subscription)
      .map(bill => bill.subscription))];
    const subscriptionInput = input('subscription', t.subscriptionLabel, {
      maxLength: 80, autocomplete: 'off', list: 'subscription-options', placeholder: t.subscriptionPlaceholder,
      onchange: event => {
        form.subscription = event.target.value;
        if (!form.id && (!form.first_reading || form.first_reading === this.#lastReading(form.kind, previousSubscription))) {
          form.first_reading = this.#lastReading(form.kind, form.subscription);
          this.shadowRoot.querySelector('[data-key="field-first_reading"]').value = form.first_reading;
          estimate.textContent = this.#estimate();
        }
      },
    });
    return h('form.surface', { onsubmit: save },
      h('h2', null, form.id ? t.formEdit : t.formAdd),
      h('div.fields', null,
        h('label', null, t.fields.kind, kind),
        subscriptionInput,
        input('first_reading', t.firstReading, { type: 'date', required: true }),
        input('last_reading', t.lastReading, { type: 'date', required: true }),
        input('consumption', t.consumption(UNITS[form.kind]), { ...decimal, required: form.kind !== 'gas' }),
        form.kind === 'gas' && input('energy', t.fields.energy, decimal),
        input('cost', t.cost, { ...decimal, required: true })),
      h('datalist', { id: 'subscription-options' }, suggestions.map(value => h('option', { value }))),
      estimate,
      h('p.muted', null, t.subscriptionHelp),
      h('p.muted', null, t.costHelp),
      h('div.actions', null,
        h('button.primary', { type: 'submit', key: 'save', disabled: this.#busy }, t.save),
        h('button', {
          type: 'button', key: 'cancel', onclick: () => { this.#form = null; this.#message = null; this.#draw(); },
        }, t.cancel)));
  }

  // Import and export

  #download() {
    const { csv, filename } = this.#exported;
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = h('a', { href: url, download: filename });
    this.shadowRoot.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  #transferTab() {
    const t = this.#t;
    const read = async event => {
      const [file] = event.target.files;
      if (!file) return;
      this.#preview = null;
      this.#message = null;
      if (file.size > 800_000) {
        this.#csv = '';
        this.#message = { error: { code: 'csv' } };
      } else {
        this.#csv = decode(await file.arrayBuffer());
      }
      this.#draw();
    };
    const run = apply => {
      const csv = this.#csv, mode = this.#legacyMode;
      const command = { type: 'fatura/import', csv, apply, legacy_mode: mode };
      if (apply && mode === 'assign') command.preview_token = this.#preview?.preview_token;
      return void this.#send(command, result => {
        if (!apply) {
          this.#preview = { ...result, csv, mode };
          return;
        }
        this.#preview = null;
        this.#csv = '';
        this.#legacyMode = 'protect';
        this.#message = { text: () => this.#t.imported(result.added, result.updated) };
      });
    };
    // A preview of earlier text or a different migration choice is not shown.
    const preview = this.#preview?.csv === this.#csv && this.#preview?.mode === this.#legacyMode
      ? this.#preview : null;
    const changed = preview ? preview.added + preview.updated : 0;
    const listed = preview && preview.rows.length > 0 && h('ul.list.preview', null, preview.rows.map(row => h('li', null,
      h('span', null, `${row.action === 'assign' ? t.assignedRow : row.action === 'add' ? t.newRow : t.updatedRow} · ${t.kinds[row.kind]} · `
        + (row.subscription ? `${t.fields.subscription}: ${row.subscription} · ` : '')
        + `${this.#day(row.first_reading)} - ${this.#day(row.last_reading)}`),
      h('span', null, row.action === 'assign' && Number(row.previous_cost) !== Number(row.cost)
        ? `${this.#money(Number(row.previous_cost))} → ${this.#money(Number(row.cost))}` : this.#money(Number(row.cost))))),
    changed > preview.rows.length && h('li', null, t.more(changed - preview.rows.length)));
    const exportAll = () => void this.#send({ type: 'fatura/export' }, result => {
      this.#exported = result;
      this.#download();
    });
    return [
      h('section.surface', null,
        h('h2', null, t.importTitle),
        h('p.muted', null, CSV_HEADER + '; abonelik'),
        h('p.muted', null, t.importSubscriptionHelp),
        h('label', null, t.importSubscription, h('select', {
          key: 'legacy-mode', disabled: this.#busy,
          onchange: event => { this.#legacyMode = event.target.value; this.#preview = null; this.#message = null; this.#draw(); },
        }, [['protect', t.importProtect], ['assign', t.importAssign], ['separate', t.importSeparate]].map(([value, caption]) =>
          h('option', { value, selected: value === this.#legacyMode }, caption)))),
        h('label', null, t.chooseFile,
          h('input', { type: 'file', key: 'file', accept: '.csv,.txt', disabled: this.#busy, onchange: read })),
        h('label', null, t.paste, h('textarea', {
          key: 'paste', value: this.#csv, spellcheck: false, disabled: this.#busy,
          oninput: event => {
            this.#csv = event.target.value;
            if (!this.#preview) return;
            this.#preview = null;
            // Remove in place: a redraw would take the cursor out of the box.
            for (const part of this.shadowRoot.querySelectorAll('.preview')) part.remove();
          },
        })),
        preview && h('p.notice.preview', { role: 'status' }, t.preview(preview.total, preview.added, preview.updated)),
        listed,
        h('div.actions', null,
          h('button', { key: 'check', disabled: this.#busy, onclick: () => run(false) }, t.check),
          preview && h('button.primary.preview', {
            key: 'apply', disabled: this.#busy || !changed, onclick: () => run(true),
          }, t.apply))),
      this.#data.bills.length > 0 && h('section.surface', null,
        h('h2', null, t.exportTitle),
        h('p.muted', null, t.exportHelp),
        h('div.actions', null, h('button', { key: 'download', disabled: this.#busy, onclick: exportAll }, t.download)),
        this.#exported && h('label', null, t.exportText, h('textarea', {
          key: 'exported', readOnly: true, value: this.#exported.csv.replace(/^\uFEFF/, ''),
        }))),
    ];
  }
}

customElements.define('fatura-panel', FaturaPanel);
