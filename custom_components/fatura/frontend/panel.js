/* Fatura Takibi panel, in the Cosa Local design language: theme colours, a sticky bar with tabs and
   bordered rounded cards. No external requests; text is only ever set as text, never as HTML. */

const STRINGS = {
  tr: {
    tabs: { summary: 'Genel', bills: 'Faturalar', transfer: 'Aktarım' },
    kinds: { gas: 'Doğal gaz', electricity: 'Elektrik', water: 'Su' },
    fields: {
      kind: 'Tür', first_reading: 'İlk okuma', last_reading: 'Son okuma', consumption: 'Tüketim',
      energy: 'Enerji (kWh)', cost: 'Tutar', unit: 'Birim',
    },
    errors: {
      kind: 'Fatura türü tanınmadı.',
      date: 'Tarih okunamadı. Örnek: 31.01.2026',
      period: 'Son okuma ilk okumadan sonra, en çok 366 gün sonra olmalı ve gelecekte olmamalı.',
      unit: 'Birim bu fatura türüne uymuyor.',
      number: 'Geçerli bir sayı yazın, örnek: 1850,40',
      ambiguous: 'Sayı iki türlü okunabiliyor. Binlik nokta kullanmayın: 1850 ya da 1,85 yazın.',
      columns: 'Satırda fazla sütun var. Ondalık virgül kullanıyorsanız sütunları noktalı virgülle ayırın.',
      energy: 'Enerji (kWh) sütunu yalnız doğal gaz içindir.',
      conflict: 'Tüketim ile enerji (kWh) birbirini tutmuyor.',
      statistics: 'Kaydedildi, ama Enerji panosuna yazılamadı. Home Assistant günlüğüne bakın.',
      overlap: 'Bu tarihler aynı türden başka bir faturayla çakışıyor.',
      duplicate: 'Aynı tür ve tarihler dosyada iki kez var.',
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
    perDay: text => `günde ${text}`,
    chart: 'Aylık tutar', total: 'Toplam', month: 'Ay', table: 'Tablo olarak göster',
    partial: '* Ayın bütün günleri faturalı değil.',
    energyTitle: 'Enerji panosu',
    energyOffer: kinds => `${kinds} Enerji panosuna eklenebilir.`,
    energyOld: 'Enerji panosunda eski Energy Ledger kaynakları duruyor.',
    energyAdd: 'Enerji panosuna ekle', energyClean: 'Eskileri listeden çıkar', energyConfirm: 'Onayla',
    energyWillAdd: kinds => `Eklenecek: ${kinds}. Sizin eklediğiniz diğer kaynaklar olduğu gibi kalır.`,
    energyWillRemove: n => `Listeden çıkarılacak: ${n} eski Energy Ledger kaynağı. İstatistikleri silinmez.`,
    energyOthers: kinds => `Dikkat: ${kinds} için panoda başka kaynak da var; ikisi toplanır.`,
    energyIncomplete: 'Dikkat: bazı doğal gaz faturalarında m³ ya da kWh eksik; panoda o günler boş kalır.',
    energyDone: 'Enerji panosu güncellendi.', energyPresent: 'Faturalarınız Enerji panosunda.',
    energyOpen: 'Enerji panosunu aç',
    energyHint: 'Enerji panosu bugünü gösterir; faturalarınız için ay ya da yıl aralığını seçin.',
    importTitle: 'CSV dosyasından aktar', chooseFile: 'Dosya seçin', paste: 'ya da içeriğini yapıştırın',
    check: 'Kontrol et', apply: 'Aktar',
    preview: (total, added, updated) => `${total} fatura okundu: ${added} yeni, ${updated} güncellenecek.`,
    imported: (added, updated) => `${added} fatura eklendi, ${updated} fatura güncellendi.`,
    newRow: 'Yeni', updatedRow: 'Güncellenecek', more: n => `ve ${n} fatura daha`,
    exportTitle: 'CSV olarak dışa aktar',
    exportHelp: 'Bütün faturalar, buraya geri aktarılabilen biçimde. Yedek için kullanın.',
    download: 'CSV indir', exportText: 'İndirme açılmadıysa bu metni kopyalayın',
  },
  en: {
    tabs: { summary: 'Overview', bills: 'Bills', transfer: 'Transfer' },
    kinds: { gas: 'Gas', electricity: 'Electricity', water: 'Water' },
    fields: {
      kind: 'Type', first_reading: 'First reading', last_reading: 'Last reading', consumption: 'Use',
      energy: 'Energy (kWh)', cost: 'Amount', unit: 'Unit',
    },
    errors: {
      kind: 'Unknown bill type.',
      date: 'The date could not be read. Example: 2026-01-31',
      period: 'The last reading must be after the first, at most 366 days later and not in the future.',
      unit: 'The unit does not fit this bill type.',
      number: 'Enter a number, for example 1850.40',
      ambiguous: 'This number can be read two ways. Leave out thousands separators: 1850 or 1.85.',
      columns: 'A row has too many columns. With decimal commas, separate the columns with semicolons.',
      energy: 'The energy (kWh) column is for gas only.',
      conflict: 'Use and energy (kWh) do not agree.',
      statistics: 'Saved, but the Energy dashboard could not be updated. See the Home Assistant log.',
      overlap: 'These dates overlap another bill of the same type.',
      duplicate: 'The same type and dates appear twice in the file.',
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
    perDay: text => `${text} a day`,
    chart: 'Cost per month', total: 'Total', month: 'Month', table: 'Show as a table',
    partial: '* Not every day of the month is billed.',
    energyTitle: 'Energy dashboard',
    energyOffer: kinds => `${kinds} can be added to the Energy dashboard.`,
    energyOld: 'The Energy dashboard still lists sources of the old Energy Ledger.',
    energyAdd: 'Add to the Energy dashboard', energyClean: 'Take the old ones off', energyConfirm: 'Confirm',
    energyWillAdd: kinds => `To be added: ${kinds}. Your other sources stay as they are.`,
    energyWillRemove: n => `To be taken off the list: ${n} old Energy Ledger sources. Their statistics stay.`,
    energyOthers: kinds => `Note: the dashboard has another source for ${kinds}; the two add up.`,
    energyIncomplete: 'Note: some gas bills lack m³ or kWh; those days stay empty in the dashboard.',
    energyDone: 'The Energy dashboard was updated.', energyPresent: 'Your bills are in the Energy dashboard.',
    energyOpen: 'Open the Energy dashboard',
    energyHint: 'The dashboard opens on today; pick a month or a year to see your bills.',
    importTitle: 'Import a CSV file', chooseFile: 'Choose a file', paste: 'or paste its contents',
    check: 'Check', apply: 'Import',
    preview: (total, added, updated) => `${total} bills read: ${added} new, ${updated} to update.`,
    imported: (added, updated) => `${added} bills added, ${updated} updated.`,
    newRow: 'New', updatedRow: 'Update', more: n => `and ${n} more bills`,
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
`;

/** A small element builder: h('button.primary', {onclick}, 'text', child). */
function h(tag, props, ...children) {
  const [name, ...classes] = tag.split('.');
  const element = document.createElement(name);
  if (classes.length) element.className = classes.join(' ');
  for (const [key, value] of Object.entries(props ?? {})) {
    if (key.startsWith('aria-') || ['role', 'style', 'scope'].includes(key)) element.setAttribute(key, value);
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

class FaturaPanel extends HTMLElement {
  #hass = null;
  #lang = 'tr';
  #data = null;
  #energy = null; // what adding to the Energy dashboard would do
  #askEnergy = false;
  #tab = 'summary';
  #open = new Set(); // unfolded groups and bills, kept across redraws
  #kind = 'gas'; // offered for a new bill: the one entered last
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
    const data = await this.#hass.callWS({ type: 'fatura/list' });
    try {
      this.#energy = await this.#hass.callWS({ type: 'fatura/energy', apply: false });
    } catch {
      this.#energy = null; // the card is left out; the bills still work
    }
    this.#data = data;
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
    } catch (error) {
      this.#fail(error);
      // Saved after all, or gone meanwhile: show what is really stored.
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
      ? { id: bill.id, kind: bill.kind, first_reading: bill.first_reading, last_reading: bill.last_reading,
          consumption: comma(bill.consumption), energy: comma(bill.energy), cost: comma(bill.cost) }
      : { kind: this.#kind, first_reading: this.#lastReading(this.#kind), last_reading: '',
          consumption: '', energy: '', cost: '' };
    this.#tab = 'bills';
    this.#message = null;
    this.#want = 'field-kind';
    this.#draw();
  }

  /** A new bill usually starts on the day the previous one ended. */
  #lastReading(kind) {
    return this.#data.bills.find(bill => bill.kind === kind)?.last_reading ?? '';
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
      h('header.top', null, h('div.bar', null, menu, h('h1', null, 'Fatura Takibi')),
        h('div.tabs', { role: 'tablist', onkeydown: move }, tabs)),
      h('main', null, message, page));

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

  #summaryTab() {
    const t = this.#t;
    const cards = KINDS.map(kind => {
      const [last, previous] = this.#data.bills.filter(bill => bill.kind === kind);
      if (!last) return null;
      const change = previous?.unit === last.unit && previous.daily_amount
        ? (last.daily_amount / previous.daily_amount - 1) * 100 : null;
      const line = (label, value) => h('div.row', null, h('span.muted', null, label), h('b', null, value));
      const compared = (label, percent) => percent !== null && percent !== undefined
        && line(label, t.change(this.#number(Math.abs(percent), 0), percent < 0));
      return h('section.surface', null,
        h('h2', null, t.kinds[kind]),
        h('div', null, h('div.big', null, this.#money(Number(last.cost))),
          h('p.muted', null, `${this.#day(last.first_reading)} – ${this.#day(last.last_reading)} · ${t.days(last.days)}`)),
        line(t.use, `${this.#number(last.amount)} ${last.unit}`),
        line(t.daily, `${this.#number(last.daily_amount)} ${last.unit} · ${this.#money(last.daily_cost)}`),
        last.unit_price !== null && line(t.unitPrice, `${this.#money(last.unit_price)} / ${last.unit}`),
        compared(t.previous, change),
        compared(t.lastYear, last.year_change));
    }).filter(Boolean);
    if (cards.length) return [this.#energyCard(), h('div.columns', null, cards), this.#chartCard()];
    return [h('section.surface', null, h('h2', null, t.none),
      h('p.muted', null, t.noneHelp),
      h('div.actions', null, h('button.primary', { key: 'add', onclick: () => this.#edit(null) }, t.add),
        h('button', { key: 'go-import', onclick: () => this.#go('transfer') }, t.import))),
    this.#energyCard()];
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
      return h('section.surface', null, h('div.row.plain', null,
        h('span.muted', null, plan.legacy?.length ? t.energyOld : t.energyPresent),
        h('button.quiet', { key: 'energy-open', onclick: open }, t.energyOpen)),
      h('p.muted', null, t.energyHint));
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

  /** Stacked bars of the cost per calendar month, with a tooltip and the same figures as a table. */
  #chartCard() {
    const t = this.#t;
    const months = this.#data.months;
    if (!months.length) return null;
    const kinds = STACK.filter(kind => months.some(month => month.costs[kind] !== undefined));
    const total = month => kinds.reduce((sum, kind) => sum + (month.costs[kind] ?? 0), 0);
    const top = ceiling(Math.max(...months.map(total)));
    const name = month => this.#date(`${month.month}-01`, { month: 'long', year: 'numeric' }) + (month.partial ? ' *' : '');

    const tip = h('div.tip', { hidden: true });
    const show = (month, column) => {
      tip.replaceChildren(h('b', null, name(month)),
        ...[...kinds].reverse().filter(kind => month.costs[kind] !== undefined).map(kind => h('div', null,
          h(`span.dot.${kind}`, null), h('span', null, t.kinds[kind]), h('span', null, this.#money(month.costs[kind])))),
        h('div', null, h('span', null, t.total), h('b', null, this.#money(total(month)))));
      tip.hidden = false;
      // Beside the column, so that it does not cover the bar it describes.
      const room = tip.parentElement.offsetWidth - tip.offsetWidth;
      const after = column.offsetLeft + column.offsetWidth + 4;
      const left = after <= room ? after : column.offsetLeft - tip.offsetWidth - 4;
      tip.style.left = `${Math.max(0, Math.min(left, room))}px`;
    };
    const hide = () => { tip.hidden = true; };

    const columns = months.map(month => {
      const column = h('button', {
        type: 'button', key: `month-${month.month}`,
        'aria-label': `${name(month)}: ${t.total} ${this.#money(total(month))}`,
        onpointerenter: () => show(month, column), onfocus: () => show(month, column),
        onblur: hide, onclick: () => show(month, column),
      },
      h('span.stack', null, kinds.filter(kind => month.costs[kind] > 0).map(kind =>
        h(`span.${kind}`, { style: `height: ${(month.costs[kind] / top) * 176}px` }))),
      h('small', null, this.#date(`${month.month}-01`, { month: 'short' }) + (month.partial ? '*' : '')));
      return column;
    });

    const table = h('table', null,
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, t.month),
        kinds.map(kind => h('th', { scope: 'col' }, t.kinds[kind])), h('th', { scope: 'col' }, t.total))),
      h('tbody', null, [...months].reverse().map(month => h('tr', null,
        h('th', { scope: 'row' },
          this.#date(`${month.month}-01`, { month: 'short', year: 'numeric' }) + (month.partial ? ' *' : '')),
        kinds.map(kind => h('td', null, month.costs[kind] === undefined ? '–' : this.#money(month.costs[kind], 0))),
        h('td', null, this.#money(total(month), 0))))));

    return h('section.surface', null,
      h('h2', null, t.chart),
      h('div.legend', null, kinds.map(kind => h('span', null, h(`span.dot.${kind}`, null), t.kinds[kind]))),
      h('div.chart', null,
        h('div.axis', { 'aria-hidden': 'true' }, [top, top / 2, 0].map(value => h('span', null, this.#money(value, 0)))),
        h('div.plot', null,
          h('div.grid', { 'aria-hidden': 'true' }, h('i', null), h('i', null), h('i', null)),
          h('div.cols', { onpointerleave: hide }, columns),
          tip)),
      months.some(month => month.partial) && h('p.muted', null, t.partial),
      this.#fold('table', '', h('span.label', null, t.table), h('div.scroll', null, table)));
  }

  // Bills

  #billsTab() {
    const t = this.#t;
    if (this.#form) return [this.#formCard()];
    const groups = KINDS.map(kind => this.#group(kind)).filter(Boolean);
    return [
      h('div.actions', null, h('button.primary', { key: 'add', onclick: () => this.#edit(null) }, t.add)),
      groups.length ? groups : h('p.muted', null, t.none),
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
      const gap = gaps.find(item => item.to === bill.first_reading);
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
      kind: bill.kind, first_reading: bill.first_reading, last_reading: bill.last_reading,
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
        if (!form.id) form.first_reading = this.#lastReading(form.kind);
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
        this.#open.add(bill.kind); // show where it went
        this.#message = { text: () => this.#t.saved };
      });
    };
    const decimal = { inputMode: 'decimal', autocomplete: 'off' };
    return h('form.surface', { onsubmit: save },
      h('h2', null, form.id ? t.formEdit : t.formAdd),
      h('div.fields', null,
        h('label', null, t.fields.kind, kind),
        input('first_reading', t.firstReading, { type: 'date', required: true }),
        input('last_reading', t.lastReading, { type: 'date', required: true }),
        input('consumption', t.consumption(UNITS[form.kind]), { ...decimal, required: form.kind !== 'gas' }),
        form.kind === 'gas' && input('energy', t.fields.energy, decimal),
        input('cost', t.cost, { ...decimal, required: true })),
      estimate,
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
    const run = apply => void this.#send({ type: 'fatura/import', csv: this.#csv, apply }, result => {
      if (!apply) {
        this.#preview = { ...result, csv: this.#csv };
        return;
      }
      this.#preview = null;
      this.#csv = '';
      this.#message = { text: () => this.#t.imported(result.added, result.updated) };
    });
    // A preview of an earlier text is not shown.
    const preview = this.#preview?.csv === this.#csv ? this.#preview : null;
    const changed = preview ? preview.added + preview.updated : 0;
    const listed = preview && preview.rows.length > 0 && h('ul.list.preview', null, preview.rows.map(row => h('li', null,
      h('span', null, `${row.action === 'add' ? t.newRow : t.updatedRow} · ${t.kinds[row.kind]} · `
        + `${this.#day(row.first_reading)} – ${this.#day(row.last_reading)}`),
      h('span', null, this.#money(Number(row.cost))))),
    changed > preview.rows.length && h('li', null, t.more(changed - preview.rows.length)));
    const exportAll = () => void this.#send({ type: 'fatura/export' }, result => {
      this.#exported = result;
      this.#download();
    });
    return [
      h('section.surface', null,
        h('h2', null, t.importTitle),
        h('p.muted', null, CSV_HEADER),
        h('label', null, t.chooseFile,
          h('input', { type: 'file', key: 'file', accept: '.csv,.txt', onchange: read })),
        h('label', null, t.paste, h('textarea', {
          key: 'paste', value: this.#csv, spellcheck: false,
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
