/* =====================================================================
   AUDITKAS — Personal Finance SPA (Google Sheets + Telegram Bot Ready)
   Zero-dependency ES6+ app with offline cache & demo mode.
   ===================================================================== */

(() => {
  'use strict';

  // Exact lists from user's Google Apps Script (Code.gs)
  const KATEGORI_LIST = [
    'Makan & Minum',
    'Transport',
    'Belanja',
    'Tagihan',
    'Hiburan',
    'Kesehatan',
    'Pendidikan',
    'Tabungan/Investasi',
    'Gaji',
    'Bonus',
    'Usaha',
    'Lainnya',
  ];

  const METODE_LIST = [
    'Cash',
    'QRIS',
    'Transfer',
    'E-Wallet',
    'Kartu Kredit',
    'Tidak Disebutkan',
  ];

  const INCOME_CATEGORIES = ['Gaji', 'Bonus', 'Usaha', 'Lainnya', 'Tabungan/Investasi'];
  const MONTH_NAMES = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const DAY_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  // Category visual metadata (colors & crisp icons)
  const CAT_META = {
    'Makan & Minum': { bg: '#c6f432', fg: '#111608', bar: '#c6f432', icon: 'utensils' },
    Transport: { bg: '#6366f1', fg: '#eef2ff', bar: '#8b5cf6', icon: 'fuel' },
    Belanja: { bg: '#0ea5e9', fg: '#f0f9ff', bar: '#38bdf8', icon: 'bag' },
    Tagihan: { bg: '#8b5cf6', fg: '#f5f3ff', bar: '#a78bfa', icon: 'bolt' },
    Hiburan: { bg: '#d946ef', fg: '#fdf4ff', bar: '#e879f9', icon: 'play' },
    Kesehatan: { bg: '#10b981', fg: '#ecfdf5', bar: '#34d399', icon: 'heart' },
    Pendidikan: { bg: '#06b6d4', fg: '#ecfeff', bar: '#22d3ee', icon: 'book' },
    'Tabungan/Investasi': { bg: '#14b8a6', fg: '#f0fdfa', bar: '#2dd4bf', icon: 'piggy' },
    Gaji: { bg: '#7c3aed', fg: '#f5f3ff', bar: '#a78bfa', icon: 'briefcase' },
    Bonus: { bg: '#22c55e', fg: '#052e16', bar: '#4ade80', icon: 'percent' },
    Usaha: { bg: '#f59e0b', fg: '#451a03', bar: '#fbbf24', icon: 'store' },
    Lainnya: { bg: '#475569', fg: '#f8fafc', bar: '#94a3b8', icon: 'grid' },
  };

  const DONUT_COLORS = ['#c6f432', '#8b5cf6', '#38bdf8', '#64748b'];

  const STORAGE_KEY = 'auditkas_state_v1';

  // Crisp inline SVG icon library
  const ICONS = {
    home: '<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor"><path d="M12.7 2.3a1 1 0 0 0-1.4 0l-8.5 8A1 1 0 0 0 3.5 12H5v8a2 2 0 0 0 2 2h3v-6h4v6h3a2 2 0 0 0 2-2v-8h1.5a1 1 0 0 0 .7-1.7l-8.5-8z"/></svg>',
    arrows: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16l-4-4 4-4"/><path d="M3 12h14"/><path d="M17 8l4 4-4 4"/><path d="M21 12H7"/></svg>',
    pie: '<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor"><path d="M11 2.05V13h10.95c-.5 5.05-4.76 9-9.95 9-5.52 0-10-4.48-10-10 0-5.19 3.95-9.45 9-9.95z"/><path d="M13 2.05c4.73.47 8.48 4.22 8.95 8.95H13V2.05z" opacity=".82"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor"><circle cx="12" cy="8" r="4.2"/><path d="M4 20c0-3.8 3.6-6.5 8-6.5s8 2.7 8 6.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    chevRight: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    chevLeft: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    arrowDownLeft: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M17 7L7 17"/><path d="M16 17H7V8"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    qr: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14v3M14 20h6"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor"><path d="M12 2l2.1 5.9L20 10l-5.9 2.1L12 18l-2.1-5.9L4 10l5.9-2.1L12 2z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/></svg>',
    dots: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
     // Category icons
    utensils: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>',
    fuel: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V9.8a2 2 0 0 0-.6-1.4L18 5"/><path d="M3 22h11"/><path d="M6 10h5"/></svg>',
    bag: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 4v16l13-8L7 4z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    piggy: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2z"/><path d="M2 9v1c0 1.1.9 2 2 2h1"/></svg>',
    briefcase: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>',
    percent: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
    store: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/></svg>',
    grid: '<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  };

  // Date helpers (local timezone Asia/Jakarta style)
  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function toYMD(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function toYM(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
  }

  function shiftMonth(ym, delta) {
    const [y, m] = ym.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    return toYM(d);
  }

  function formatMonthLabel(ym, short = false) {
    const [y, m] = ym.split('-').map(Number);
    return `${short ? MONTH_SHORT[m - 1] : MONTH_NAMES[m - 1]} ${y}`;
  }

  function formatDateHeading(ymd) {
    const today = toYMD(new Date());
    const yest = new Date();
    yest.setDate(yest.getDate() - 1);
    const yesterday = toYMD(yest);
    if (ymd === today) return 'Hari Ini';
    if (ymd === yesterday) return 'Kemarin';
    const [y, m, d] = ymd.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return `${DAY_SHORT[dt.getDay()]}, ${d} ${MONTH_SHORT[m - 1]} ${y}`;
  }

  function formatRp(n, withSign = false) {
    const val = Math.round(Number(n) || 0);
    const absStr = Math.abs(val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    if (withSign) {
      if (val > 0) return `+ Rp${absStr}`;
      if (val < 0) return `- Rp${absStr}`;
    }
    return `${val < 0 ? '-' : ''}Rp${absStr}`;
  }

  function formatRpShort(n) {
    const val = Math.abs(Math.round(Number(n) || 0));
    const sign = n < 0 ? '-' : '';
    if (val >= 1_000_000_000) {
      return `${sign}Rp${(val / 1_000_000_000).toFixed(2).replace('.', ',').replace(/,00$/, '')} M`;
    }
    if (val >= 1_000_000) {
      return `${sign}Rp${(val / 1_000_000).toFixed(2).replace('.', ',').replace(/0$/, '').replace(/,$/, '')} jt`;
    }
    if (val >= 1_000) {
      return `${sign}Rp${Math.round(val / 1_000)} rb`;
    }
    return `${sign}Rp${val}`;
  }

  function escapeHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getGreeting() {
    const h = new Date().getHours();
    if (h < 11) return 'Selamat pagi,';
    if (h < 15) return 'Selamat siang,';
    if (h < 18) return 'Selamat sore,';
    return 'Selamat malam,';
  }

  // Build rich realistic demo dataset anchored to current month
  function createDemoData() {
    const now = new Date();
    const curYM = toYM(now);
    const prevYM = shiftMonth(curYM, -1);
    const prev2YM = shiftMonth(curYM, -2);
    const maxDay = now.getDate();

    const clampDay = (d) => pad2(Math.max(1, Math.min(d, maxDay)));
    const yestDate = new Date(now.getTime() - 86400000);
    const todayStr = toYMD(now);
    const yestStr = toYMD(yestDate);

    const tx = [
      // Historical base for realistic total balance (Rp24.850.000 vibe)
      { id: 'demo_h1', rowNumber: 2, tanggal: `${prev2YM}-01`, jam: '09:00', tipe: 'Pemasukan', nominal: 22450000, kategori: 'Gaji', deskripsi: 'Saldo Awal & Gaji', metode: 'Transfer', bulan: prev2YM },
      { id: 'demo_h2', rowNumber: 3, tanggal: `${prev2YM}-15`, jam: '14:20', tipe: 'Pengeluaran', nominal: 1730000, kategori: 'Tagihan', deskripsi: 'Cicilan & Utilitas', metode: 'Transfer', bulan: prev2YM },

      // Last month (for trend comparison)
      { id: 'demo_p1', rowNumber: 4, tanggal: `${prevYM}-01`, jam: '09:05', tipe: 'Pemasukan', nominal: 8000000, kategori: 'Gaji', deskripsi: 'Gaji Bulanan', metode: 'Transfer', bulan: prevYM },
      { id: 'demo_p2', rowNumber: 5, tanggal: `${prevYM}-06`, jam: '12:40', tipe: 'Pengeluaran', nominal: 1450000, kategori: 'Makan & Minum', deskripsi: 'Groceries & Makan', metode: 'QRIS', bulan: prevYM },
      { id: 'demo_p3', rowNumber: 6, tanggal: `${prevYM}-11`, jam: '08:15', tipe: 'Pengeluaran', nominal: 920000, kategori: 'Transport', deskripsi: 'BBM & E-Toll', metode: 'E-Wallet', bulan: prevYM },
      { id: 'demo_p4', rowNumber: 7, tanggal: `${prevYM}-17`, jam: '19:30', tipe: 'Pengeluaran', nominal: 1050000, kategori: 'Belanja', deskripsi: 'Kebutuhan Rumah', metode: 'Transfer', bulan: prevYM },
      { id: 'demo_p5', rowNumber: 8, tanggal: `${prevYM}-22`, jam: '10:00', tipe: 'Pengeluaran', nominal: 1600000, kategori: 'Tagihan', deskripsi: 'Listrik, WiFi & Kos', metode: 'Transfer', bulan: prevYM },

      // Current month transactions
      { id: 'demo_c1', rowNumber: 9, tanggal: `${curYM}-${clampDay(1)}`, jam: '09:00', tipe: 'Pemasukan', nominal: 8250000, kategori: 'Gaji', deskripsi: 'Gaji - PT Nusantara Tech', metode: 'Transfer', bulan: curYM },
      { id: 'demo_c2', rowNumber: 10, tanggal: `${curYM}-${clampDay(3)}`, jam: '10:15', tipe: 'Pengeluaran', nominal: 950000, kategori: 'Tagihan', deskripsi: 'Listrik PLN & WiFi', metode: 'Transfer', bulan: curYM },
      { id: 'demo_c3', rowNumber: 11, tanggal: `${curYM}-${clampDay(5)}`, jam: '13:10', tipe: 'Pengeluaran', nominal: 410000, kategori: 'Makan & Minum', deskripsi: 'Makan Siang & Kopi', metode: 'QRIS', bulan: curYM },
      { id: 'demo_c4', rowNumber: 12, tanggal: `${curYM}-${clampDay(8)}`, jam: '18:20', tipe: 'Pengeluaran', nominal: 450000, kategori: 'Transport', deskripsi: 'Isi BBM & Tol', metode: 'E-Wallet', bulan: curYM },
      { id: 'demo_c5', rowNumber: 13, tanggal: `${curYM}-${clampDay(11)}`, jam: '20:05', tipe: 'Pengeluaran', nominal: 672500, kategori: 'Belanja', deskripsi: 'Belanja Bulanan', metode: 'QRIS', bulan: curYM },
      { id: 'demo_c6', rowNumber: 14, tanggal: `${curYM}-${clampDay(14)}`, jam: '21:10', tipe: 'Pengeluaran', nominal: 286000, kategori: 'Hiburan', deskripsi: 'Nonton & Langganan', metode: 'Kartu Kredit', bulan: curYM },
      { id: 'demo_c7', rowNumber: 15, tanggal: `${curYM}-${clampDay(17)}`, jam: '12:00', tipe: 'Pengeluaran', nominal: 792000, kategori: 'Makan & Minum', deskripsi: 'Katering & Cafe', metode: 'QRIS', bulan: curYM },
      { id: 'demo_c8', rowNumber: 16, tanggal: `${curYM}-${clampDay(19)}`, jam: '08:40', tipe: 'Pengeluaran', nominal: 220000, kategori: 'Transport', deskripsi: 'Ojol & Parkir Mingguan', metode: 'E-Wallet', bulan: curYM },
      { id: 'demo_c9', rowNumber: 17, tanggal: yestStr, jam: '19:40', tipe: 'Pengeluaran', nominal: 87500, kategori: 'Belanja', deskripsi: 'Indomaret Kebutuhan', metode: 'QRIS', bulan: yestStr.slice(0, 7) },
      { id: 'demo_c10', rowNumber: 18, tanggal: yestStr, jam: '10:05', tipe: 'Pemasukan', nominal: 25000, kategori: 'Bonus', deskripsi: 'Cashback OVO', metode: 'E-Wallet', bulan: yestStr.slice(0, 7) },
      { id: 'demo_c11', rowNumber: 19, tanggal: todayStr, jam: '14:32', tipe: 'Pengeluaran', nominal: 48000, kategori: 'Makan & Minum', deskripsi: 'GoFood Makan Siang', metode: 'QRIS', bulan: todayStr.slice(0, 7) },
      { id: 'demo_c12', rowNumber: 20, tanggal: todayStr, jam: '12:15', tipe: 'Pengeluaran', nominal: 150000, kategori: 'Transport', deskripsi: 'Shell Pertamax', metode: 'Cash', bulan: todayStr.slice(0, 7) },
      { id: 'demo_c13', rowNumber: 21, tanggal: todayStr, jam: '11:20', tipe: 'Pengeluaran', nominal: 54000, kategori: 'Hiburan', deskripsi: 'Netflix Bulanan', metode: 'Kartu Kredit', bulan: todayStr.slice(0, 7) },
    ];

    const budgets = [
      { kategori: 'Makan & Minum', budgetBulanan: 1500000 },
      { kategori: 'Transport', budgetBulanan: 1000000 },
      { kategori: 'Belanja', budgetBulanan: 1000000 },
      { kategori: 'Tagihan', budgetBulanan: 1000000 },
      { kategori: 'Hiburan', budgetBulanan: 500000 },
    ];

    return { transaksi: tx, budgetRaw: budgets };
  }

  // Application State
  const defaultState = () => {
    const demo = createDemoData();
    return {
      tab: 'beranda',
      selectedMonth: toYM(new Date()),
      hideBalance: false,
      activeCashflowIdx: null,
      showAllBudgets: false,
      txSearch: '',
      txFilter: 'Semua', // Semua | Pemasukan | Pengeluaran | QRIS | Cash | Transfer | E-Wallet
      txCategoryFilter: '',
      txSort: 'newest', // newest | oldest | highest | lowest
      settings: {
        userName: 'Raka Pratama',
        avatar: 'assets/avatar.png',
        webAppUrl: '',
        apiKey: '',
        autoSync: true,
        hideByDefault: false,
      },
      mode: 'demo', // demo | live
      syncStatus: 'idle', // idle | syncing | ok | error
      syncError: '',
      lastSync: '',
      transaksi: demo.transaksi,
      budgetRaw: demo.budgetRaw, // [{ kategori, budgetBulanan }]
             periodeAktif: 0,
    };
  };

  let state = loadState();
  let toastTimer = null;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!saved) return defaultState();
      const base = defaultState();
      const merged = {
        ...base,
        ...saved,
        settings: { ...base.settings, ...(saved.settings || {}) },
        selectedMonth: saved.selectedMonth || toYM(new Date()),
        hideBalance: Boolean(saved.settings?.hideByDefault),
        syncStatus: 'idle',
        syncError: '',
      };
      if (!Array.isArray(merged.transaksi)) merged.transaksi = base.transaksi;
      if (!Array.isArray(merged.budgetRaw)) merged.budgetRaw = base.budgetRaw;
      return merged;
    } catch {
      return defaultState();
    }
  }

  function persistState() {
    try {
      const toSave = {
        settings: state.settings,
        mode: state.mode,
        lastSync: state.lastSync,
        transaksi: state.transaksi,
        budgetRaw: state.budgetRaw,
        periodeAktif: state.periodeAktif,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (e) {
      // Ignore quota errors gracefully
    }
  }

  // Toast helper
  function showToast(msg, isError = false) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'toast' + (isError ? ' is-error' : '');
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 3000);
  }

  // ===================================================================
  // GOOGLE APPS SCRIPT API CLIENT
  // ===================================================================

  function isLiveConfigured() {
    return Boolean(state.settings.webAppUrl.trim() && state.settings.apiKey.trim());
  }

  function normalizeUrl(url) {
    return String(url || '').trim();
  }

  async function apiGetAll(bulan) {
    const url = normalizeUrl(state.settings.webAppUrl);
    const key = String(state.settings.apiKey || '').trim();
    if (!url || !key) throw new Error('URL Web App dan APP_API_KEY wajib diisi.');

    const sep = url.includes('?') ? '&' : '?';
    const fullUrl = `${url}${sep}action=getAll&bulan=${encodeURIComponent(bulan)}&key=${encodeURIComponent(key)}&_t=${Date.now()}`;
    const res = await fetch(fullUrl, { method: 'GET', redirect: 'follow' });
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('Respons bukan JSON. Pastikan Code.gs sudah di-update & di-deploy versi baru.');
    }
    if (!data || !data.ok) {
      throw new Error(data?.error || 'Gagal membaca data dari Google Sheets.');
    }
    return data;
  }

  async function apiPost(action, payload) {
    const url = normalizeUrl(state.settings.webAppUrl);
    const key = String(state.settings.apiKey || '').trim();
    if (!url || !key) throw new Error('URL Web App dan APP_API_KEY wajib diisi.');

    // Use text/plain to avoid CORS preflight with Google Apps Script Web App
    const res = await fetch(url, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        source: 'apk',
        apiKey: key,
        action,
        ...payload,
      }),
    });
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('Respons POST bukan JSON. Pastikan Web App di-deploy "Siapa saja / Anyone".');
    }
    if (!data || !data.ok) {
      throw new Error(data?.error || 'Gagal menyimpan ke Google Sheets.');
    }
    return data;
  }

  async function syncFromSheets(silent = false) {
    if (!isLiveConfigured()) {
      if (!silent) showToast('Isi URL Web App & APP_API_KEY di tab Profil terlebih dahulu.', true);
      return false;
    }
    state.syncStatus = 'syncing';
    state.syncError = '';
    renderCurrent();
    try {
      const data = await apiGetAll(state.selectedMonth);
      state.mode = 'live';
      state.transaksi = (data.transaksi || []).map((t) => ({
        ...t,
        nominal: Math.round(Number(t.nominal) || 0),
        bulan: t.bulan || String(t.tanggal || '').slice(0, 7),
      }));
      state.budgetRaw = (data.budget || []).map((b) => ({
        kategori: b.kategori,
        budgetBulanan: Math.round(Number(b.budgetBulanan) || 0),
      }));
      state.lastSync = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      state.periodeAktif = Number(data.periodeAktif ?? data.periode ?? state.periodeAktif ?? 0);
      state.syncStatus = 'ok';
      persistState();
      renderCurrent();
      if (!silent) showToast(`Sinkron berhasil! ${state.transaksi.length} transaksi dimuat.`);
      return true;
    } catch (err) {
      state.syncStatus = 'error';
      state.syncError = err.message || 'Koneksi gagal.';
      renderCurrent();
      if (!silent) showToast(state.syncError, true);
      return false;
    }
  }

   async function analisaAI() {
    const btn = document.getElementById('ai-btn');
    const teks = document.getElementById('ai-text');
    if (!btn || !teks) return;

    if (!isLiveConfigured()) {
      teks.textContent = 'Hubungkan dulu ke Google Sheets di tab Profil ya.';
      return;
    }

    btn.disabled = true;
    btn.textContent = '⏳ Menganalisa...';
    teks.textContent = 'AI lagi baca keuangan periode ini, tunggu sebentar...';

    try {
      const hasil = await apiPost('analisaAI', {});
      teks.textContent = hasil.analisa || 'AI tidak ngasih hasil. Coba lagi ya.';
    } catch (err) {
      teks.textContent = 'Gagal: ' + (err.message || 'tidak bisa menghubungi server.');
    } finally {
      btn.disabled = false;
      btn.textContent = '✨ Analisa Lagi';
    }
  }

     async function tanyaAI() {
    const input = document.getElementById('ai-ask-input');
    const btn = document.getElementById('ai-ask-btn');
    const jawab = document.getElementById('ai-answer');
    if (!input || !btn || !jawab) return;

    const pertanyaan = input.value.trim();
    if (!pertanyaan) {
      jawab.textContent = 'Ketik dulu pertanyaannya ya.';
      input.focus();
      return;
    }
    if (!isLiveConfigured()) {
      jawab.textContent = 'Hubungkan dulu ke Google Sheets di tab Profil ya.';
      return;
    }

    btn.disabled = true;
    btn.textContent = '...';
    jawab.textContent = 'AI lagi mikir...';

    try {
      const hasil = await apiPost('tanyaAI', { pertanyaan });
      jawab.textContent = hasil.jawaban || 'AI tidak ngasih jawaban. Coba lagi ya.';
      input.value = '';
    } catch (err) {
      jawab.textContent = 'Gagal: ' + (err.message || 'tidak bisa menghubungi server.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Tanya';
    }
  }

   // ===================================================================
  // ANALYTICS / COMPUTATIONS
  // ===================================================================

  function computeMetrics(bulan) {
    const prevBulan = shiftMonth(bulan, -1);
    let totalAllIncome = 0;
    let totalAllExpense = 0;
    let monthIncome = 0;
    let monthExpense = 0;
    let prevIncome = 0;
    let prevExpense = 0;
    const byCategory = {};
    const byMethod = {};

       state.transaksi.forEach((tx) => {
      if (Number(tx.periode ?? 0) !== Number(state.periodeAktif ?? 0)) return;
      const val = Math.round(Number(tx.nominal) || 0);
      const b = tx.bulan || String(tx.tanggal || '').slice(0, 7);
      if (tx.tipe === 'Pemasukan') {
        totalAllIncome += val;
        if (b === bulan) monthIncome += val;
        if (b === prevBulan) prevIncome += val;
        } else {
        totalAllExpense += val;
        byCategory[tx.kategori] = (byCategory[tx.kategori] || 0) + val;
        if (b === bulan) {
          monthExpense += val;
          byMethod[tx.metode] = (byMethod[tx.metode] || 0) + val;
        }
        if (b === prevBulan) prevExpense += val;
      }
    });

    const totalSaldo = totalAllIncome - totalAllExpense;
    const monthNet = monthIncome - monthExpense;
    const prevNet = prevIncome - prevExpense;

    // Trend % for hero card (compare current balance vs balance before this month)
    const prevBalanceApprox = totalSaldo - monthNet;
    let trendPct = 0;
    if (prevBalanceApprox > 0) {
      trendPct = ((monthNet / prevBalanceApprox) * 100);
    } else if (monthIncome > 0) {
      trendPct = ((monthNet / monthIncome) * 100);
    }

    // Savings rate & daily average / prediction (matches Dashboard sheet!)
    const savingsRate = monthIncome > 0 ? ((monthIncome - monthExpense) / monthIncome) * 100 : 0;
    const now = new Date();
    const isCurrentMonth = bulan === toYM(now);
    const [y, m] = bulan.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const elapsedDays = isCurrentMonth ? Math.max(1, now.getDate()) : daysInMonth;
    const avgDailyExpense = Math.round(monthExpense / elapsedDays);
    const predictedMonthExpense = isCurrentMonth ? Math.round((monthExpense / elapsedDays) * daysInMonth) : monthExpense;

    // Expense change vs last month for Tips Hemat
    const expenseDiffPct = prevExpense > 0 ? Math.round(((monthExpense - prevExpense) / prevExpense) * 100) : 0;

    // Budget computation for selected month
    const budgetItems = state.budgetRaw
      .filter((b) => b.kategori && Number(b.budgetBulanan) > 0)
      .map((b) => {
        const limit = Math.round(Number(b.budgetBulanan) || 0);
        const spent = byCategory[b.kategori] || 0;
        const sisa = limit - spent;
        const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
        return {
          kategori: b.kategori,
          budgetBulanan: limit,
          terpakai: spent,
          sisa,
          persentase: pct,
          status: spent > limit ? 'Overbudget' : pct >= 80 ? 'Waspada' : 'Aman',
        };
      });

    const totalBudget = budgetItems.reduce((s, x) => s + x.budgetBulanan, 0);
    const totalBudgetSpent = budgetItems.reduce((s, x) => s + x.terpakai, 0);
    const budgetPct = totalBudget > 0 ? Math.round((totalBudgetSpent / totalBudget) * 100) : 0;

     // Arus kas kumulatif per tanggal dalam periode aktif
    const tglMap = new Map();
    state.transaksi.forEach((tx) => {
      if (Number(tx.periode ?? 0) !== Number(state.periodeAktif ?? 0)) return;
      if (!tglMap.has(tx.tanggal)) tglMap.set(tx.tanggal, { masuk: 0, keluar: 0 });
      const g = tglMap.get(tx.tanggal);
      if (tx.tipe === 'Pemasukan') g.masuk += Math.round(Number(tx.nominal) || 0);
      else g.keluar += Math.round(Number(tx.nominal) || 0);
    });
    let runMasuk = 0, runKeluar = 0;
    const buckets = Array.from(tglMap.keys()).sort().map((tgl) => {
      const g = tglMap.get(tgl);
      runMasuk += g.masuk; runKeluar += g.keluar;
      const [, mm, dd] = tgl.split('-').map(Number);
      return { label: `${dd} ${MONTH_SHORT[mm - 1]}`, masuk: runMasuk, keluar: runKeluar, value: runKeluar };
    });
    if (buckets.length === 0) buckets.push(       { label: 'Mulai', masuk: 0, keluar: 0, value: 0 },       { label: 'Hari ini', masuk: 0, keluar: 0, value: 0 }     );     if (buckets.length === 1) buckets.unshift({ label: 'Mulai', masuk: 0, keluar: 0, value: 0 });

    // Donut: 3 teratas + sisanya digabung ke Lainnya (tidak dobel)
    const sortedCats = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
    const donutData = sortedCats.slice(0, 3).map(([k, v], i) => ({ name: k, value: v, color: DONUT_COLORS[i] }));
    const otherSum = sortedCats.slice(3).reduce((s, [, v]) => s + v, 0);
    if (otherSum > 0) {
      const lain = donutData.find((d) => d.name === 'Lainnya');
      if (lain) lain.value += otherSum;
      else donutData.push({ name: 'Lainnya', value: otherSum, color: DONUT_COLORS[3] });
    }

    const alerts = budgetItems.filter((b) => b.persentase >= 80);

    return {
      totalSaldo,
      monthIncome,
      monthExpense,
      monthNet,
      prevExpense,
      prevNet,
      trendPct,
      savingsRate,
      avgDailyExpense,
      predictedMonthExpense,
      expenseDiffPct,
      byCategory,
      byMethod,
      donutData,
      budgetItems,
      totalBudget,
      totalBudgetSpent,
      budgetRemain: totalBudget - totalBudgetSpent,
      budgetPct,
      buckets,
      alerts,
    };
  }

  // Natural Indonesian Quick Parser (mirrors user's Telegram bot parseWithRegex_)
  function parseQuickText(rawText) {
    const now = new Date();
    let text = String(rawText || '').trim();
    const lower = text.toLowerCase();

    let tanggal = toYMD(now);
    if (/\bkemarin\b/i.test(text)) {
      const d = new Date(now.getTime() - 86400000);
      tanggal = toYMD(d);
      text = text.replace(/\bkemarin\b/gi, ' ');
    }

    const isPemasukan =
      /^\s*\+/.test(text) ||
      /\b(gaji|bonus|thr|refund|cashback|transfer masuk|pemasukan|uang masuk|dibayar|hasil jual|komisi|dividen)\b/i.test(lower);
    const tipe = isPemasukan ? 'Pemasukan' : 'Pengeluaran';
    text = text.replace(/^\s*\+\s*/, '').replace(/^\s*-\s*/, '');

    let nominal = 0;
    let token = '';
    const mJt = text.match(/(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(jt|juta)\b/i);
    const mRb = text.match(/(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(rb|ribu|k)\b/i);
    const mFmt = text.match(/(?:rp\.?\s*)?\b(\d{1,3}(?:[.,]\d{3})+)\b/i);
    const mNum = text.match(/(?:rp\.?\s*)?\b(\d{3,})\b/i);
    if (mJt) {
      nominal = Math.round(parseFloat(mJt[1].replace(',', '.')) * 1_000_000);
      token = mJt[0];
    } else if (mRb) {
      nominal = Math.round(parseFloat(mRb[1].replace(',', '.')) * 1_000);
      token = mRb[0];
    } else if (mFmt) {
      nominal = parseInt(mFmt[1].replace(/[.,]/g, ''), 10);
      token = mFmt[0];
    } else if (mNum) {
      nominal = parseInt(mNum[1], 10);
      token = mNum[0];
    }
    if (!nominal || nominal <= 0) return null;

    let metode = 'Tidak Disebutkan';
    const metodeRules = [
      ['QRIS', /\b(qris)\b/i],
      ['Cash', /\b(cash|tunai)\b/i],
      ['E-Wallet', /\b(gopay|ovo|dana|shopeepay|spay|linkaja)\b/i],
      ['Kartu Kredit', /\b(cc|kartu kredit|credit card|paylater)\b/i],
      ['Transfer', /\b(transfer|tf|bca|mandiri|bni|bri|bsi|jago|seabank|jenius|blu)\b/i],
    ];
    for (const [label, rx] of metodeRules) {
      if (rx.test(text)) {
        metode = label;
        break;
      }
    }

    let kategori = 'Lainnya';
    const katRules = isPemasukan
      ? [
          ['Gaji', /\b(gaji|salary|upah)\b/i],
          ['Bonus', /\b(bonus|thr|insentif|cashback|komisi|hadiah|refund)\b/i],
          ['Usaha', /\b(jual|jualan|omzet|profit|project|proyek|freelance|klien|order)\b/i],
        ]
      : [
          ['Makan & Minum', /\b(makan|minum|kopi|nasi|bakso|mie|ayam|sate|padang|sarapan|jajan|snack|kafe|cafe|teh|gofood|grabfood|shopeefood|lunch|dinner)\b/i],
          ['Transport', /\b(bensin|pertalite|pertamax|bbm|parkir|tol|gojek|grab|maxim|ojol|kereta|krl|mrt|tj|bus|tiket|servis|oli)\b/i],
          ['Tagihan', /\b(listrik|pln|air|pdam|wifi|internet|indihome|pulsa|kuota|paket data|kos|kontrakan|cicilan|bpjs|netflix|spotify|icloud)\b/i],
          ['Belanja', /\b(beli|belanja|shopee|tokopedia|lazada|indomaret|alfamart|supermarket|baju|sepatu|skincare|sabun|shampoo)\b/i],
          ['Hiburan', /\b(nonton|bioskop|game|topup|liburan|wisata|hotel|jalan|karaoke)\b/i],
          ['Kesehatan', /\b(obat|apotek|dokter|klinik|rs|rumah sakit|vitamin|checkup|gigi)\b/i],
          ['Pendidikan', /\b(buku|kursus|kelas|kuliah|sekolah|spp|seminar|udemy)\b/i],
          ['Tabungan/Investasi', /\b(nabung|tabungan|investasi|reksadana|saham|emas|deposito|crypto|bibit)\b/i],
        ];
    for (const [label, rx] of katRules) {
      if (rx.test(lower)) {
        kategori = label;
        break;
      }
    }

    let deskripsi = text.replace(token, ' ').replace(/\s+/g, ' ').trim();
    if (!deskripsi) deskripsi = kategori;
    deskripsi = deskripsi.charAt(0).toUpperCase() + deskripsi.slice(1);

    return { tanggal, tipe, nominal, kategori, metode, deskripsi };
  }

  // ===================================================================
  // SVG CHART RENDERERS
  // ===================================================================

  function renderCategoryBadge(kategori, round = false) {
    const meta = CAT_META[kategori] || CAT_META.Lainnya;
    const icon = ICONS[meta.icon] || ICONS.grid;
    return `<div class="cat-badge ${round ? 'is-round' : ''}" style="background:${meta.bg};color:${meta.fg};box-shadow:0 6px 16px ${meta.bg}33;">${icon}</div>`;
  }

  function renderHeroWaveSvg() {
    return `
      <svg class="hero-wave" viewBox="0 0 260 190" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="waveViolet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.05" />
            <stop offset="55%" stop-color="#a855f7" stop-opacity="0.65" />
            <stop offset="100%" stop-color="#c6f432" stop-opacity="0.1" />
          </linearGradient>
          <linearGradient id="waveLime" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stop-color="#c6f432" stop-opacity="0.08" />
            <stop offset="60%" stop-color="#c6f432" stop-opacity="0.65" />
            <stop offset="100%" stop-color="#d4ff4d" stop-opacity="0.85" />
          </linearGradient>
          <filter id="waveBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
        <path d="M10,120 C75,140 120,40 185,68 C218,82 238,52 265,38 L265,165 L10,165 Z" fill="url(#waveViolet)" filter="url(#waveBlur)" opacity="0.7" />
        <path d="M25,132 C85,126 128,48 182,78 C216,96 235,62 265,48" fill="none" stroke="url(#waveLime)" stroke-width="3.2" stroke-linecap="round" />
        <path d="M5,118 C65,146 112,72 172,102 C210,120 232,96 265,86" fill="none" stroke="#a78bfa" stroke-width="2.4" stroke-linecap="round" opacity="0.75" />
      </svg>
    `;
  }

  function renderCashflowChart(buckets) {
      if (!buckets || buckets.length === 0) buckets = [{ label: 'Mulai', masuk: 0, keluar: 0 }, { label: 'Hari ini', masuk: 0, keluar: 0 }];
    const W = 340, H = 128, padX = 14, padTop = 40, padBot = 12;
    const chartW = W - padX * 2, chartH = H - padTop - padBot;
    const maxVal = Math.max(100000, ...buckets.map((b) => Math.max(b.masuk, b.keluar)));
    const pts = (key) => buckets.map((b, i) => ({
      x: padX + (buckets.length === 1 ? chartW / 2 : (i / (buckets.length - 1)) * chartW),
      y: padTop + chartH - (b[key] / maxVal) * chartH, ...b,
    }));
    const smooth = (p) => {
      let d = `M ${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`;
      for (let i = 1; i < p.length; i++) {
        const cx = (p[i - 1].x + p[i].x) / 2;
        d += ` C ${cx.toFixed(1)} ${p[i - 1].y.toFixed(1)}, ${cx.toFixed(1)} ${p[i].y.toFixed(1)}, ${p[i].x.toFixed(1)} ${p[i].y.toFixed(1)}`;
      }
      return d;
    };
    const pMasuk = pts('masuk'), pKeluar = pts('keluar');
    const lineMasuk = smooth(pMasuk), lineKeluar = smooth(pKeluar);
    const area = `${lineKeluar} L ${pKeluar[pKeluar.length - 1].x} ${H - padBot} L ${pKeluar[0].x} ${H - padBot} Z`;
    const activeIdx = state.activeCashflowIdx !== null && state.activeCashflowIdx < buckets.length
      ? state.activeCashflowIdx : buckets.length - 1;
    const ap = pKeluar[activeIdx], ab = buckets[activeIdx];
    const selisih = ab.masuk - ab.keluar;
    const tipLeft = Math.max(20, Math.min(80, (ap.x / W) * 100));
    const step = Math.max(1, Math.ceil(buckets.length / 5));
    return `
      <div class="chart-wrap">
        <div class="cf-legend">
          <span><i style="background:#c6f432"></i>Masuk ${state.hideBalance ? '•••' : formatRpShort(ab.masuk)}</span>
          <span><i style="background:#a78bfa"></i>Keluar ${state.hideBalance ? '•••' : formatRpShort(ab.keluar)}</span>
          <span class="cf-selisih ${selisih >= 0 ? 'is-plus' : 'is-minus'}">${selisih >= 0 ? '+' : '-'}${state.hideBalance ? '•••' : formatRpShort(Math.abs(selisih))}</span>
        </div>
        <div class="chart-tooltip" style="left:${tipLeft}%">${ab.label}</div>
        <svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}">
          <defs>
            <linearGradient id="cashAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#a78bfa" stop-opacity="0.30" />
              <stop offset="100%" stop-color="#a78bfa" stop-opacity="0" />
            </linearGradient>
          </defs>
          <path d="${area}" fill="url(#cashAreaGrad)" />
          <line x1="${ap.x}" y1="${padTop - 8}" x2="${ap.x}" y2="${H - padBot}" stroke="rgba(255,255,255,0.25)" stroke-dasharray="3 3" />
          <path class="cf-line" d="${lineMasuk}" fill="none" stroke="#c6f432" stroke-width="2.6" stroke-linecap="round" />
          <path class="cf-line cf-line--delay" d="${lineKeluar}" fill="none" stroke="#a78bfa" stroke-width="2.6" stroke-linecap="round" />
          <circle class="cf-pulse" cx="${pMasuk[activeIdx].x}" cy="${pMasuk[activeIdx].y}" r="5" fill="#c6f432" />
          <circle cx="${ap.x}" cy="${ap.y}" r="4.5" fill="#fff" stroke="#a78bfa" stroke-width="2" />
          <path class="cf-flow" d="${lineKeluar}" fill="none" stroke="#e9d5ff" stroke-width="3.4" stroke-linecap="round" opacity="0.85" />
          <path class="cf-flow" d="${lineMasuk}" fill="none" stroke="#f7fee7" stroke-width="3.4" stroke-linecap="round" opacity="0.8" />
          ${pKeluar.map((p) => `<circle class="cf-dot" cx="${p.x}" cy="${p.y}" r="3.6" fill="#a78bfa" stroke="#fff" stroke-width="1.2" />`).join('')}
          ${pMasuk.map((p) => `<circle class="cf-dot" cx="${p.x}" cy="${p.y}" r="3.6" fill="#c6f432" stroke="#fff" stroke-width="1.2" />`).join('')}
          ${pKeluar.map((p, i) => `<circle data-cf-idx="${i}" cx="${p.x}" cy="${p.y}" r="16" fill="transparent" style="cursor:pointer" />`).join('')}
        </svg>
        <div class="chart-axis">
          ${buckets.map((b, i) => (i % step === 0 || i === buckets.length - 1) ? `
            <button type="button" class="chart-axis__tick ${i === activeIdx ? 'is-active' : ''}" data-cf-idx="${i}"><span>${b.label}</span></button>` : '').join('')}
        </div>
      </div>`;
  }

  function renderDonutChart(donutData, totalExpense) {
    const size = 142, stroke = 17, r = (size - stroke) / 2, c = 2 * Math.PI * r;
    const sel = state.donutSel != null ? donutData[state.donutSel] : null;
    let arcs = '';
    if (totalExpense <= 0 || donutData.length === 0) {
      arcs = `<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="${stroke}" />`;
    } else {
      let offset = 0;
      const gap = donutData.length > 1 ? 4 : 0;
      arcs = donutData.map((seg, i) => {
        const frac = seg.value / totalExpense;
        const len = Math.max(2, frac * c - gap);
        const w = sel && state.donutSel === i ? stroke + 6 : stroke;
        const op = sel && state.donutSel !== i ? 0.35 : 1;
        const el = `<circle class="donut-seg" data-donut-idx="${i}" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${seg.color}" stroke-width="${w}" opacity="${op}" stroke-dasharray="${len.toFixed(2)} ${(c-len).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${size/2} ${size/2})" style="cursor:pointer" />`;
        offset += frac * c;
        return el;
      }).join('');
    }
    const pct = sel && totalExpense > 0 ? Math.round((sel.value / totalExpense) * 100) : 0;
    return `
      <div class="donut-wrap">
        <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
          <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="${stroke}" />
          ${arcs}
        </svg>
        <div class="donut-center">
          <div class="donut-center__val">${state.hideBalance ? '•••' : formatRpShort(sel ? sel.value : totalExpense)}</div>
          <div class="donut-center__sub">${sel ? `${escapeHtml(sel.name)} • ${pct}%` : `Total Periode ${state.periodeAktif ?? 0}`}</div>
        </div>
      </div>`;
  }

  function renderRadialGauge(pct) {
    const size = 108;
    const stroke = 11;
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, pct));
    const dashOffset = c - (clamped / 100) * c;
    const strokeColor = pct > 100 ? '#f87171' : pct >= 80 ? '#fbbf24' : '#c6f432';

    return `
      <div class="gauge-wrap">
        <div class="gauge-box">
          <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
            <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="${stroke}" />
            <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${strokeColor}" stroke-width="${stroke}" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${dashOffset.toFixed(2)}" stroke-linecap="round" transform="rotate(-90 ${size / 2} ${size / 2})" style="filter:drop-shadow(0 0 8px ${strokeColor}66);" />
          </svg>
          <div class="gauge-center">
            <div class="gauge-pct">${pct}%</div>
            <div class="gauge-lbl">Terpakai</div>
          </div>
        </div>
        <div class="gauge-bar-track">
          <div class="gauge-bar-fill" style="width:${clamped}%"></div>
        </div>
      </div>
    `;
  }

  function getCoinMode() {
    const h = new Date().getHours();
    if (h < 11) return 'pagi';
    if (h < 15) return 'siang';
    if (h < 18) return 'sore';
    return 'malam';
  }

function renderCoinMascotLama() {
    const jam = new Date().getHours();
    const gaya =
      jam >= 5 && jam < 11 ? 'pagi'
      : jam >= 11 && jam < 15 ? 'siang'
      : jam >= 15 && jam < 19 ? 'sore'
      : jam >= 19 && jam < 23 ? 'malam'
      : 'tidur';

    const aksesoris = {
      pagi: '<g class="coin-prop"><circle cx="98" cy="18" r="9" fill="#facc15"/><g stroke="#facc15" stroke-width="3" stroke-linecap="round"><path d="M98 2v5M98 29v5M82 18h5M109 18h5M87 7l3 3M106 26l3 3M109 7l-3 3M90 26l-3 3"/></g></g>',
      siang: '<g class="coin-prop"><rect x="34" y="42" width="24" height="15" rx="7" fill="#111827"/><rect x="64" y="42" width="24" height="15" rx="7" fill="#111827"/><path d="M58 47h6M34 46l-9-5M88 46l9-5" stroke="#111827" stroke-width="4" stroke-linecap="round"/></g>',
      sore: '<g class="coin-prop" fill="#fde68a"><path d="M98 8l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"/><path d="M16 22l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z"/></g>',
      malam: '<g class="coin-prop"><path d="M38 24q24-24 48-6-20 2-24 12-14-2-24-6z" fill="#6366f1"/><circle cx="88" cy="17" r="7" fill="#e0e7ff"/></g>',
      tidur: '<g class="coin-prop"><path d="M38 24q24-24 48-6-20 2-24 12-14-2-24-6z" fill="#4338ca"/><circle cx="88" cy="17" r="7" fill="#e0e7ff"/><text x="94" y="42" font-size="15" font-weight="900" fill="#c7d2fe">Z</text><text x="104" y="30" font-size="11" font-weight="900" fill="#c7d2fe">z</text></g>'
    }[gaya];

    // Gaya tangan beda tiap jam, nggak dadah terus
    const tangan = {
      // Pagi: meregang, dua tangan ke atas
      pagi: '<g class="coin-arm coin-arm-l"><path d="M24 66q-14-8-16-24" stroke="#65a30d" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="8" cy="40" r="6" fill="#d9f99d"/></g>'
          + '<g class="coin-arm coin-arm-r"><path d="M98 66q14-8 16-24" stroke="#65a30d" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="114" cy="40" r="6" fill="#d9f99d"/></g>',
      // Siang: jempol ke atas + pegang minuman
      siang: '<g class="coin-arm coin-arm-l"><path d="M24 72q-12 2-14 12" stroke="#65a30d" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="2" y="78" width="14" height="18" rx="3" fill="#f59e0b"/><path d="M9 78l4-9" stroke="#fda4af" stroke-width="3" stroke-linecap="round"/></g>'
           + '<g class="coin-arm coin-arm-r"><path d="M98 68q14-4 16-18" stroke="#65a30d" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="115" cy="46" r="6" fill="#d9f99d"/><path d="M115 46v-9" stroke="#d9f99d" stroke-width="5" stroke-linecap="round"/></g>',
      // Sore: menunjuk bintang + tangan di pinggang
      sore: '<g class="coin-arm coin-arm-l"><path d="M24 72q-13 6-8 16" stroke="#65a30d" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="18" cy="90" r="6" fill="#d9f99d"/></g>'
          + '<g class="coin-arm coin-arm-r"><path d="M98 64q13-8 14-22" stroke="#65a30d" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="113" cy="40" r="6" fill="#d9f99d"/><path d="M113 40l3-9" stroke="#d9f99d" stroke-width="4" stroke-linecap="round"/></g>',
      // Malam: tangan menutup mulut menguap
      malam: '<g class="coin-arm coin-arm-l"><path d="M24 76q-12 8-10 18" stroke="#65a30d" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="15" cy="96" r="6" fill="#d9f99d"/></g>'
           + '<g class="coin-arm coin-arm-r"><path d="M98 74q-14 2-26-4" stroke="#65a30d" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="70" cy="69" r="7" fill="#d9f99d"/></g>',
      // Tidur: meluk bantal
      tidur: '<rect x="38" y="76" width="46" height="26" rx="12" fill="#6366f1"/><rect x="38" y="76" width="46" height="26" rx="12" fill="none" stroke="#818cf8" stroke-width="3"/>'
           + '<g class="coin-arm coin-arm-l"><path d="M24 72q10 14 24 16" stroke="#65a30d" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="50" cy="89" r="6" fill="#d9f99d"/></g>'
           + '<g class="coin-arm coin-arm-r"><path d="M98 72q-10 14-24 16" stroke="#65a30d" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="72" cy="89" r="6" fill="#d9f99d"/></g>'
    }[gaya];
      const awan = (x, y, s, warna, kelas) =>
      `<g transform="translate(${x} ${y}) scale(${s})"><g class="coin-cloud ${kelas}" fill="${warna}">
         <ellipse cx="0" cy="0" rx="13" ry="7"/><ellipse cx="9" cy="-4" rx="10" ry="7"/><ellipse cx="-9" cy="-3" rx="9" ry="6"/>
       </g></g>`;
    const bintang = (x, y, s, kelas) =>
      `<g transform="translate(${x} ${y}) scale(${s})"><path class="coin-star ${kelas}" d="M0-7l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill="#fde68a"/></g>`;
    const bulan = (x, y, s) =>
      `<g transform="translate(${x} ${y}) scale(${s})"><g class="coin-moon">
         <path d="M8-14a16 16 0 1 0 10 26A19 19 0 0 1 8-14z" fill="#c7d2fe"/>
       </g></g>`;

        const latar = {
      pagi: `<g class="coin-sun"><circle cx="28" cy="28" r="14" fill="#facc15"/>
               <g stroke="#facc15" stroke-width="5" stroke-linecap="round">
                 <path d="M28 4v6M28 46v6M4 28h6M46 28h6M11 11l4 4M41 41l4 4M45 11l-4 4M15 41l-4 4"/>
               </g></g>`
            + awan(98, 30, .75, '#ddd6fe', 'coin-cloud-a') + awan(18, 92, .6, '#c4b5fd', 'coin-cloud-b'),
      siang: `<circle cx="61" cy="58" r="50" fill="#38bdf8" opacity=".35"/>`
            + `<g class="coin-sun"><circle cx="98" cy="24" r="11" fill="#facc15"/>
               <g stroke="#facc15" stroke-width="4" stroke-linecap="round">
                 <path d="M98 6v5M98 37v5M80 24h5M111 24h5M85 11l4 4M107 33l4 4M111 11l-4 4M89 33l-4 4"/>
               </g></g>`
            + awan(24, 32, .8, '#f5f3ff', 'coin-cloud-a') + awan(100, 74, .65, '#ede9fe', 'coin-cloud-b'),
      sore: `<circle class="coin-sunset" cx="96" cy="32" r="19" fill="#fb923c" opacity=".85"/>`
           + `<circle cx="96" cy="32" r="26" fill="#f97316" opacity=".22"/>`
           + awan(26, 28, .75, '#fbcfe8', 'coin-cloud-a') + awan(20, 96, .65, '#c4b5fd', 'coin-cloud-b')
           + bintang(106, 72, .75, 'coin-star-a'),
      malam: bulan(100, 24, .9)
           + bintang(18, 24, .85, 'coin-star-a') + bintang(38, 12, .55, 'coin-star-b')
           + bintang(106, 68, .65, 'coin-star-b') + bintang(14, 84, .55, 'coin-star-a'),
      tidur: bulan(102, 22, .75)
           + bintang(16, 28, .65, 'coin-star-b') + bintang(106, 82, .55, 'coin-star-a')
           + bintang(20, 98, .5, 'coin-star-b')
    }[gaya];
    const mata = (gaya === 'malam' || gaya === 'tidur')
      ? '<path d="M40 52q6 5 12 0M70 52q6 5 12 0" stroke="#365314" stroke-width="4" fill="none" stroke-linecap="round"/>'
      : gaya === 'siang' ? ''
      : '<g class="coin-eye"><circle cx="46" cy="50" r="4.5" fill="#1a2e05"/><circle cx="76" cy="50" r="4.5" fill="#1a2e05"/><circle cx="47.5" cy="48.5" r="1.5" fill="#fff"/><circle cx="77.5" cy="48.5" r="1.5" fill="#fff"/></g>';

    const mulut = gaya === 'tidur'
      ? '<circle cx="61" cy="68" r="4" fill="none" stroke="#365314" stroke-width="3.5"/>'
      : gaya === 'pagi'
      ? '<ellipse cx="61" cy="67" rx="6" ry="8" fill="#365314"/>'
      : '<path d="M48 64q13 12 26 0" stroke="#365314" stroke-width="4.5" fill="none" stroke-linecap="round"/>';

    return `
      <div class="coin-mascot coin-${gaya}" data-action="coin-tap" aria-hidden="true">
        <svg viewBox="0 0 122 132">
           ${latar}
            <defs>
            <radialGradient id="coinBody" cx="35%" cy="28%" r="80%">
              <stop offset="0%" stop-color="#f7fee7"/>
              <stop offset="35%" stop-color="#d9f99d"/>
              <stop offset="75%" stop-color="#a3e635"/>
              <stop offset="100%" stop-color="#65a30d"/>
            </radialGradient>
          </defs>
          ${gaya === 'tidur' ? '<rect x="6" y="26" width="110" height="88" rx="30" fill="#6366f1" stroke="#a5b4fc" stroke-width="4"/><rect x="16" y="36" width="90" height="68" rx="24" fill="none" stroke="#c7d2fe" stroke-width="3" opacity=".55"/><circle cx="18" cy="38" r="7" fill="#818cf8"/><circle cx="104" cy="38" r="7" fill="#818cf8"/><circle cx="18" cy="102" r="7" fill="#818cf8"/><circle cx="104" cy="102" r="7" fill="#818cf8"/>' : ''}
          <g class="coin-leg coin-leg-l"><path d="M48 104v13" stroke="#365314" stroke-width="7" stroke-linecap="round"/><ellipse cx="43" cy="121" rx="12" ry="6" fill="#fff"/><path d="M32 121h22" stroke="#84cc16" stroke-width="4"/></g>
          <g class="coin-leg coin-leg-r"><path d="M74 104v13" stroke="#365314" stroke-width="7" stroke-linecap="round"/><ellipse cx="79" cy="121" rx="12" ry="6" fill="#fff"/><path d="M68 121h22" stroke="#84cc16" stroke-width="4"/></g>
          <ellipse cx="61" cy="124" rx="36" ry="7" fill="#000" opacity=".30"/>
          <circle cx="61" cy="62" r="43" fill="url(#coinBody)" stroke="#65a30d" stroke-width="5"/>
          <path d="M28 90a40 40 0 0 0 66 0" fill="none" stroke="#3f6212" stroke-width="7" stroke-linecap="round" opacity=".35"/>
          <path d="M96 34a43 43 0 0 1 8 34" fill="none" stroke="#ecfccb" stroke-width="4" stroke-linecap="round" opacity=".85"/>
          <circle cx="61" cy="62" r="34" fill="none" stroke="#65a30d" stroke-width="3" stroke-dasharray="3 6" opacity=".65"/>
          <ellipse cx="42" cy="36" rx="17" ry="10" fill="#fff" opacity=".80" transform="rotate(-24 42 36)"/>
          <circle cx="35" cy="30" r="4" fill="#fff" opacity=".95"/>
          ${mata}
          <circle cx="36" cy="62" r="6" fill="#fda4af" opacity=".8"/>
          <circle cx="86" cy="62" r="6" fill="#fda4af" opacity=".8"/>
          ${mulut}
          ${gaya === 'tidur' ? '' : '<text x="61" y="92" text-anchor="middle" font-size="15" font-weight="900" fill="#4d7c0f">Rp</text>'}
          ${tangan}
          ${aksesoris}
        </svg>
      </div>`;
  }

function renderCoinMascot() {
   const jam = new Date().getHours();
    const gaya =
      jam >= 5 && jam < 11 ? 'pagi'
      : jam >= 11 && jam < 15 ? 'siang'
      : jam >= 15 && jam < 19 ? 'sore'
      : jam >= 19 && jam < 23 ? 'malam'
      : 'tidur';
    const zzz = gaya === 'tidur'
      ? '<div class="zzz"><span>z</span><span>z</span><span>z</span></div>'
      : '';
    const isi = gaya === 'siang'
      ? `<img class="coin-gif" src="assets/coin-siang.gif" alt="Maskot siang">`
    const isi = gaya === 'sore'
      ? `<div class="coin-rig">
           <img class="coin-part part-kaki-kiri" src="assets/coin-sore-kaki-kiri.png" alt="">
           <img class="coin-part part-kaki-kanan" src="assets/coin-sore-kaki-kanan.png" alt="">
           <img class="coin-part part-badan" src="assets/coin-sore-badan.png" alt="Maskot sore">
           <img class="coin-part part-tangan-kiri" src="assets/coin-sore-tangan-kiri.png" alt="">
           <img class="coin-part part-tangan-kanan" src="assets/coin-sore-tangan-kanan.png" alt="">
         </div>`
      : `<img src="assets/coin-${gaya}.png" alt="Maskot ${gaya}">`;
    return `
      <div class="coin-mascot mascot-wrap pose-${gaya}" data-action="coin-tap" aria-hidden="true">
        <div class="mascot-sun mascot-sun-${gaya}"></div>
        ${isi}
        <div class="mascot-shadow"></div>
        ${zzz}
      </div>`;
  }
   const TIPS_HARIAN = [
    'Catat pengeluaran kecil juga ya, biar budget nggak bocor halus.',
    'Sebelum checkout, tunggu 10 menit. Masih pengen? Baru beli.',
    'Sisihkan tabungan di awal periode, bukan dari sisa.',
    'Cek kategori paling boros minggu ini, rem dikit aja.',
    'Jajan boleh, asal masuk budget Hiburan.',
    'Bawa botol minum sendiri, hematnya kerasa sebulan.',
    'Promo bukan hemat kalau barangnya nggak dibutuhkan.',
  ];
  function getTipsHariIni() {
    const d = new Date();
    const idx = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000) % TIPS_HARIAN.length;
    return TIPS_HARIAN[idx];
  }
  // ===================================================================
  // SCREEN RENDERERS
  // ===================================================================

  function animateBalance() {
    const el = document.getElementById('hero-amount');
    if (!el || state.hideBalance) return;
    const target = Number(el.dataset.target || 0);
    const dur = 1200;
    const start = performance.now();
    function step(now) {
      const p = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      el.textContent = formatRp(Math.round(target * ease));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function renderBeranda() {
    const m = computeMetrics(state.selectedMonth);
    const hasDangerAlert = m.alerts.some((a) => a.persentase > 100);
    const trendUp = m.trendPct >= 0;
    const trendAbs = Math.abs(m.trendPct).toFixed(1).replace('.', ',');

    return `
      <section class="screen">
        <header class="home-header">
          <div class="user-greet" data-action="go-profil">
            <img src="${escapeHtml(state.settings.avatar)}" alt="Profil" class="avatar-img" />
            <div class="greet-text">
              <div class="greet-sub">${getGreeting()}</div>
              <div class="greet-name">${escapeHtml(state.settings.userName)}</div>
            </div>
          </div>
          <div class="header-actions">
            ${state.mode === 'live' ? `
              <button type="button" class="icon-circle-btn" data-action="sync-now" aria-label="Sinkronkan Google Sheets">
                <span class="${state.syncStatus === 'syncing' ? 'spin' : ''}">${ICONS.refresh}</span>
              </button>
            ` : ''}
            <button type="button" class="icon-circle-btn" data-action="open-alerts" aria-label="Notifikasi anggaran">
              ${ICONS.bell}
              ${m.alerts.length > 0 || state.mode === 'demo' ? `<span class="notif-dot ${hasDangerAlert ? 'is-danger' : ''}"></span>` : ''}
            </button>
          </div>
        </header>

        ${state.mode === 'demo' ? `
          <div class="sync-banner" data-action="go-profil">
            <div class="sync-banner__left">
              <span class="sync-dot"></span>
              <span>Mode Demo • Siap dihubungkan ke Google Sheets</span>
            </div>
            <span class="sync-banner__cta">Hubungkan ›</span>
          </div>
        ` : state.syncStatus === 'error' ? `
          <div class="sync-banner" data-action="sync-now" style="border-color:rgba(248,113,113,0.4);background:rgba(248,113,113,0.1);color:#fecaca;">
            <div class="sync-banner__left">
              <span class="sync-dot is-error"></span>
              <span>Gagal sinkron • Coba lagi</span>
            </div>
            <span class="sync-banner__cta" style="color:#f87171;">Ulangi</span>
          </div>
        ` : ''}

        <!-- Hero Card: Total Saldo -->
        <div class="hero-balance">
          ${renderHeroWaveSvg()}
          <div class="hero-balance__inner">
            <div class="hero-label-row">
              <button type="button" class="hero-label-btn" data-action="toggle-hide" aria-label="Tampilkan atau sembunyikan saldo">
                ${state.hideBalance ? ICONS.eyeOff : ICONS.eye}
                <span>Total Saldo</span>
              </button>
              <span class="hero-brand-tag"><span class="dot-lime" style="width:6px;height:6px;"></span>AUDITKAS</span>
            </div>
            <div class="hero-amount" id="hero-amount" data-target="${m.totalSaldo}">${state.hideBalance ? 'Rp ••••••••' : formatRp(0)}</div>
            <div class="hero-trend">
              <span class="trend-pill ${trendUp ? '' : 'is-down'}">${trendUp ? '▲' : '▼'} ${trendAbs}%</span>
              <span>perubahan bulan ini</span>
            </div>
            <div class="hero-split">
              <div class="hero-stat">
                <span class="hero-stat__label">Pemasukan</span>
                <span class="hero-stat__value is-income">${state.hideBalance ? 'Rp •••' : `+ ${formatRp(m.monthIncome)}`}</span>
              </div>
              <div class="hero-stat">
                <span class="hero-stat__label">Pengeluaran</span>
                <span class="hero-stat__value is-expense">↓ ${state.hideBalance ? 'Rp •••' : formatRp(m.monthExpense)}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="quick-actions">
          <button type="button" class="quick-action quick-action--lime" data-action="quick-income">
            <span class="quick-action__circle">${ICONS.arrowDownLeft}</span>
            <span class="quick-action__label">Masuk</span>
          </button>
          <button type="button" class="quick-action quick-action--lime" data-action="quick-expense">
            <span class="quick-action__circle">${ICONS.plus}</span>
            <span class="quick-action__label">Keluar</span>
          </button>
          <button type="button" class="quick-action quick-action--violet" data-action="quick-qris">
            <span class="quick-action__circle">${ICONS.qr}</span>
            <span class="quick-action__label">QRIS</span>
          </button>
          <button type="button" class="quick-action quick-action--muted" data-action="open-methods">
            <span class="quick-action__circle">${ICONS.dots}</span>
            <span class="quick-action__label">Metode</span>
          </button>
        </div>

        <!-- Arus Kas -->
        <div>
          <div class="section-head">
            <h2 class="section-title">Arus Kas</h2>
            <button type="button" class="section-link is-muted" data-action="pick-month">
              <span>Periode ${state.periodeAktif ?? 0}</span>
              ${ICONS.chevRight}
            </button>
          </div>
          <div class="card chart-card" style="margin-top:10px;">
            ${renderCashflowChart(m.buckets)}
          </div>
        </div>

        <!-- Pengeluaran Donut -->
        <div>
          <div class="section-head">
            <h2 class="section-title">Pengeluaran</h2>
            <button type="button" class="section-link" data-action="see-all-expense">Lihat Semua</button>
          </div>
          <div class="card donut-card" style="margin-top:10px;">
            ${renderDonutChart(m.donutData, m.monthExpense)}
            <div class="donut-legend">
              ${m.donutData.length === 0 ? `
                <div style="font-size:12.5px;color:var(--text-secondary);">Belum ada pengeluaran bulan ${formatMonthLabel(state.selectedMonth)}.</div>
                           ` : m.donutData.map((d, i) => {
                const pct = m.monthExpense > 0 ? Math.round((d.value / m.monthExpense) * 100) : 0;
                return `
                <div class="legend-item ${state.donutSel === i ? 'is-active' : ''}" data-donut-idx="${i}">
                  <div class="legend-item__left">
                    <span class="legend-dot" style="background:${d.color};box-shadow:0 0 8px ${d.color}66;"></span>
                    <span class="legend-name">${escapeHtml(d.name)} <small style="opacity:.6">${pct}%</small></span>
                  </div>
                  <span class="legend-val">${state.hideBalance ? '•••' : formatRpShort(d.value)}</span>
                  <div class="legend-bar"><i style="width:${pct}%;background:${d.color}"></i></div>
                </div>`;
              }).join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderTransaksi() {
    const q = state.txSearch.trim().toLowerCase();
    let list = state.transaksi.slice();

    // Filter chip
    if (state.txFilter === 'Pemasukan' || state.txFilter === 'Pengeluaran') {
      list = list.filter((t) => t.tipe === state.txFilter);
    } else if (state.txFilter !== 'Semua') {
      list = list.filter((t) => t.metode === state.txFilter);
    }

    if (state.txCategoryFilter) {
      list = list.filter((t) => t.kategori === state.txCategoryFilter);
    }

    if (q) {
      list = list.filter(
        (t) =>
          String(t.deskripsi || '').toLowerCase().includes(q) ||
          String(t.kategori || '').toLowerCase().includes(q) ||
          String(t.metode || '').toLowerCase().includes(q)
      );
    }

    // Sorting
    list.sort((a, b) => {
      if (state.txSort === 'oldest') return `${a.tanggal} ${a.jam}`.localeCompare(`${b.tanggal} ${b.jam}`);
      if (state.txSort === 'highest') return b.nominal - a.nominal;
      if (state.txSort === 'lowest') return a.nominal - b.nominal;
      return `${b.tanggal} ${b.jam}`.localeCompare(`${a.tanggal} ${a.jam}`);
    });

    // Group by tanggal
    const groups = new Map();
    list.forEach((tx) => {
      const k = tx.tanggal || 'Tanpa Tanggal';
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(tx);
    });

    const chips = ['Semua', 'Pemasukan', 'Pengeluaran', 'QRIS', 'Cash', 'Transfer', 'E-Wallet'];
    const hasExtraFilter = Boolean(state.txCategoryFilter || state.txSort !== 'newest');

    return `
      <section class="screen">
        <header class="page-header">
          <h1 class="page-title">Transaksi</h1>
          <div class="header-actions">
            ${state.mode === 'live' ? `
              <button type="button" class="icon-circle-btn" data-action="sync-now" aria-label="Segarkan data">
                <span class="${state.syncStatus === 'syncing' ? 'spin' : ''}">${ICONS.refresh}</span>
              </button>
            ` : ''}
            <button type="button" class="icon-circle-btn" data-action="open-tx-filter" aria-label="Filter transaksi" style="${hasExtraFilter ? 'border-color:var(--lime);color:var(--lime);' : ''}">
              ${ICONS.filter}
            </button>
          </div>
        </header>

        <div class="search-bar">
          <span class="search-bar__icon">${ICONS.search}</span>
          <input id="tx-search-input" type="search" class="search-bar__input" placeholder="Cari transaksi..." value="${escapeHtml(state.txSearch)}" />
          ${state.txSearch ? `<button type="button" class="search-bar__clear" data-action="clear-search" aria-label="Hapus pencarian">×</button>` : ''}
        </div>

        <div class="chip-scroll">
          ${chips.map((c) => `
            <button type="button" class="filter-chip ${state.txFilter === c ? 'is-active' : ''}" data-tx-filter="${escapeHtml(c)}">${escapeHtml(c)}</button>
          `).join('')}
        </div>

        ${state.txCategoryFilter ? `
          <div class="sync-banner" data-action="clear-cat-filter" style="padding:7px 12px;">
            <span>Kategori: <strong>${escapeHtml(state.txCategoryFilter)}</strong></span>
            <span class="sync-banner__cta">Hapus Filter ×</span>
          </div>
        ` : ''}

        ${list.length === 0 ? `
          <div class="empty-state">
            <div class="empty-state__icon">🧾</div>
            <div style="font-weight:700;color:#fff;">Belum ada transaksi cocok</div>
            <div style="font-size:12.5px;">Coba ubah filter atau ketuk tombol <strong>+</strong> untuk mencatat transaksi baru.</div>
          </div>
        ` : Array.from(groups.entries()).map(([tgl, items]) => `
          <div class="tx-group">
            <div class="tx-group__label">
              <span>${formatDateHeading(tgl)}</span>
              <span>${items.length} item</span>
            </div>
            <div class="tx-list">
              ${items.map((tx) => {
                const isInc = tx.tipe === 'Pemasukan';
                return `
                  <button type="button" class="tx-row" data-tx-detail="${escapeHtml(tx.id || 'row_' + tx.rowNumber)}">
                    ${renderCategoryBadge(tx.kategori, true)}
                    <div class="tx-info">
                      <div class="tx-title">${escapeHtml(tx.deskripsi || tx.kategori)}</div>
                      <div class="tx-meta">${escapeHtml(tx.kategori)} • ${escapeHtml(tx.metode)} • ${escapeHtml(tx.jam || '--:--')}</div>
                    </div>
                    <div class="tx-amount ${isInc ? 'is-income' : 'is-expense'}">
                      ${isInc ? '+ ' : '- '}${state.hideBalance ? 'Rp •••' : formatRp(tx.nominal)}
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </section>
    `;
  }

  function renderAnggaran() {
    const m = computeMetrics(state.selectedMonth);
    const monthName = MONTH_NAMES[Number(state.selectedMonth.slice(5, 7)) - 1];
    const items = state.showAllBudgets ? m.budgetItems : m.budgetItems.slice(0, 5);
    const tipText =
      m.prevExpense > 0
        ? m.expenseDiffPct <= 0
          ? `Kamu sudah hemat ${Math.abs(m.expenseDiffPct)}% dibanding bulan lalu. Pertahankan!`
          : `Pengeluaran naik ${m.expenseDiffPct}% dibanding bulan lalu. Prediksi akhir bulan ${formatRpShort(m.predictedMonthExpense)}.`
        : `Prediksi pengeluaran akhir bulan ${formatRpShort(m.predictedMonthExpense)} (${formatRpShort(m.avgDailyExpense)}/hari).`;

    return `
      <section class="screen">
               <header class="page-header">
          <h1 class="page-title">Anggaran</h1>
          <div class="header-actions">
            <button type="button" class="icon-circle-btn" data-action="open-periode" aria-label="Riwayat periode" style="color:var(--lime);border-color:rgba(198,244,50,.45);">
              ${ICONS.calendar}
            </button>
            <button type="button" class="icon-circle-btn" data-action="budget-menu" aria-label="Menu anggaran">
              ${ICONS.dots}
            </button>
          </div>
        </header>

        <!-- Hero Budget Summary -->
        <div class="hero-budget">
          <div class="hero-budget__left">
            <div class="hero-budget__eyebrow">Total Anggaran ${monthName}</div>
            <div class="hero-budget__amount">${state.hideBalance ? 'Rp •••••••' : formatRp(m.totalBudget)}</div>
            <div class="hero-budget__remain">
              ${m.budgetRemain >= 0
                ? `Sisa <strong>${state.hideBalance ? 'Rp •••' : formatRp(m.budgetRemain)}</strong>`
                : `Over <strong class="is-over">${state.hideBalance ? 'Rp •••' : formatRp(Math.abs(m.budgetRemain))}</strong>`}
            </div>
            <div class="hero-budget__mini-sub">dari total anggaran (${formatMonthLabel(state.selectedMonth)})</div>
          </div>
          ${renderRadialGauge(m.budgetPct)}
        </div>

        <!-- Kategori Budget -->
        <div>
          <div class="section-head">
            <h2 class="section-title">Kategori</h2>
            <button type="button" class="section-link" data-action="toggle-all-budget">
              ${state.showAllBudgets ? 'Ringkas' : (m.budgetItems.length > 5 ? 'Lihat Semua' : '+ Tambah')}
            </button>
          </div>
          <div class="budget-list" style="margin-top:10px;">
            ${items.length === 0 ? `
              <div class="empty-state">
                <div class="empty-state__icon">🎯</div>
                <div style="font-weight:700;color:#fff;">Belum ada budget diatur</div>
                <button type="button" class="btn btn-primary" style="max-width:220px;margin-top:6px;" data-action="add-budget">Atur Budget Pertama</button>
              </div>
            ` : items.map((b) => {
              const meta = CAT_META[b.kategori] || CAT_META.Lainnya;
              const barColor = b.persentase > 100 ? '#f87171' : b.persentase >= 80 ? '#fbbf24' : meta.bar;
              const pctCls = b.persentase > 100 ? 'is-over' : b.persentase >= 80 ? 'is-warn' : '';
              return `
                <button type="button" class="budget-row" data-edit-budget="${escapeHtml(b.kategori)}">
                  ${renderCategoryBadge(b.kategori, false)}
                  <div class="budget-row__content">
                    <div class="budget-row__top">
                      <div>
                        <div class="budget-row__name">${escapeHtml(b.kategori)}</div>
                        <div class="budget-row__sub">${state.hideBalance ? '•••' : formatRp(b.terpakai)} dari ${state.hideBalance ? '•••' : formatRp(b.budgetBulanan)}</div>
                      </div>
                      <div class="budget-row__pct ${pctCls}">${b.persentase}%</div>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill" style="width:${Math.min(100, b.persentase)}%;background:${barColor};box-shadow:0 0 10px ${barColor}55;"></div>
                    </div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Tips Hemat / Audit Insight Card -->
        <button type="button" class="tips-card" data-action="open-audit-insight">
          <div class="tips-card__icon">${ICONS.sparkle}</div>
          <div class="tips-card__body">
            <div class="tips-card__title">Tips Hemat</div>
            <div class="tips-card__text">${escapeHtml(tipText)}</div>
          </div>
          <span style="color:var(--text-secondary);">${ICONS.chevRight}</span>
        </button>
                <div class="tips-card" id="ai-card">
          <div class="tips-card__icon">${ICONS.sparkle}</div>
          <div class="tips-card__body">
            <div class="tips-card__title">Analisa AI</div>
            <div class="tips-card__text" id="ai-text">Pencet tombolnya, AI bakal baca keuangan periode ini.</div>
            <button type="button" id="ai-btn" data-action="analisa-ai" style="margin-top:10px;padding:8px 14px;border-radius:999px;border:0;background:var(--lime,#c6f432);color:#111;font-weight:700;">✨ Analisa Periode Ini</button>
            <div style="display:flex;gap:8px;margin-top:12px;">
              <input id="ai-ask-input" type="text" maxlength="300" placeholder="Tanya: kopi periode ini habis berapa?" style="flex:1;min-width:0;padding:10px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font-size:13px;" />
              <button type="button" id="ai-ask-btn" data-action="tanya-ai" style="padding:10px 16px;border-radius:999px;border:0;background:#8b5cf6;color:#fff;font-weight:700;">Tanya</button>
            </div>
            <div class="tips-card__text" id="ai-answer" style="margin-top:10px;"></div>
          </div>
        </div>
      </section>
    `;
  }

     function renderProfil() {
    const m = computeMetrics(state.selectedMonth);
    const statusTxt =
      state.syncStatus === 'syncing' ? 'Menyinkronkan...'
      : state.syncStatus === 'error' ? 'Koneksi Error'
      : state.mode === 'live' ? 'Terhubung Sheets'
      : 'Mode Demo (Lokal)';

       return `
      <section class="screen screen-profil">
        <div class="profile-hero3">
          ${renderCoinMascot()}
          <div class="avatar-ring" data-action="avatar-tap">
            <img src="${escapeHtml(state.settings.avatar)}" alt="Avatar" />
            <span class="avatar-cam" data-action="change-avatar">📷</span>
          </div>
          <input id="avatar-file-input" type="file" accept="image/*" hidden />
          <div class="profile-hero3__info">
            <h2 class="profile-name">${escapeHtml(state.settings.userName)}</h2>
            <div class="profile-sub">AuditKas • Personal Finance</div>
            <div class="profile-badges">
              <span class="badge-live">● ${statusTxt}</span>
              <span class="badge-periode">📅 Periode Aktif: ${state.periodeAktif ?? 0}</span>
            </div>
          </div>
        </div>

        <div class="mini-stats-grid">
          <div class="mini-stat"><div class="mini-stat__val">🧾 ${state.transaksi.length}</div><div class="mini-stat__lbl">Transaksi</div></div>
          <div class="mini-stat"><div class="mini-stat__val">👛 ${state.budgetRaw.length}</div><div class="mini-stat__lbl">Kategori Budget</div></div>
          <div class="mini-stat"><div class="mini-stat__val" style="color:var(--lime)">● ${state.mode === 'live' ? 'Live' : 'Demo'}</div><div class="mini-stat__lbl">Sumber Data</div></div>
        </div>

        <div class="profile-grid">
          <button type="button" class="profile-tile" data-action="change-avatar"><span class="profile-tile__icon">👤</span><span class="profile-tile__title">Foto Profil ›</span><span class="profile-tile__sub">Ganti foto</span></button>
          <button type="button" class="profile-tile" data-action="sync-now"><span class="profile-tile__icon">☁️</span><span class="profile-tile__title">Sinkronkan ›</span><span class="profile-tile__sub">Data Sheets</span></button>
          <button type="button" class="profile-tile" data-action="open-settings"><span class="profile-tile__icon">⚙️</span><span class="profile-tile__title">Pengaturan ›</span><span class="profile-tile__sub">Preferensi aplikasi</span></button>
          <button type="button" class="profile-tile" data-action="open-help"><span class="profile-tile__icon">❓</span><span class="profile-tile__title">Bantuan ›</span><span class="profile-tile__sub">FAQ & Dukungan</span></button>
        </div>

        <div class="card periode-card">
          <div class="section-head">
            <h2 class="section-title">📅 Ringkasan Periode ${state.periodeAktif ?? 0}</h2>
            <span class="badge-periode">Periode ${state.periodeAktif ?? 0}</span>
          </div>
          <div class="periode-split">
            <div><div class="mini-stat__lbl">↗ Pemasukan</div><div class="periode-val" style="color:var(--lime)">${state.hideBalance ? 'Rp •••' : formatRp(m.monthIncome)}</div></div>
            <div><div class="mini-stat__lbl">↓ Pengeluaran</div><div class="periode-val" style="color:#f87171">${state.hideBalance ? 'Rp •••' : formatRp(m.monthExpense)}</div></div>
          </div>
          <div class="section-head"><span class="mini-stat__lbl">Budget terpakai</span><strong style="color:var(--lime)">${m.budgetPct}%</strong></div>
          <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, m.budgetPct)}%;background:var(--lime)"></div></div>
        </div>

        <div class="tips-hero">
          <div>
            <div class="tips-hero__title">💡 Tips hari ini</div>
            <div class="tips-hero__text">${escapeHtml(getTipsHariIni())}</div>
          </div>
          ${renderCoinMascot()}
        </div>
        <div class="profile-footer">AuditKas v2.0.0<br/>Personal Finance • ${escapeHtml(state.settings.userName)}</div>
      </section>
    `;
  }
     // ===== RIWAYAT PERIODE =====
  function getPeriodeGroups() {
    const map = new Map();
    state.transaksi.forEach((tx) => {
      const key = String(tx.periode ?? tx.bulan ?? String(tx.tanggal || '').slice(0, 7));
      if (!map.has(key)) map.set(key, { key, list: [], masuk: 0, keluar: 0, min: tx.tanggal, max: tx.tanggal });
      const g = map.get(key);
      g.list.push(tx);
      if (tx.tipe === 'Pemasukan') g.masuk += Number(tx.nominal) || 0;
      else g.keluar += Number(tx.nominal) || 0;
      if (tx.tanggal < g.min) g.min = tx.tanggal;
      if (tx.tanggal > g.max) g.max = tx.tanggal;
    });
       const aktif = String(state.periodeAktif ?? 0);     if (!map.has(aktif)) {       const hariIni = toYMD(new Date());       map.set(aktif, { key: aktif, list: [], masuk: 0, keluar: 0, min: hariIni, max: hariIni });     }     return Array.from(map.values()).sort((a, b) => Number(b.key) - Number(a.key));
  }
  function periodeLabel(g) {
    const f = (ymd) => { const [y, m, d] = String(ymd).split('-').map(Number); return `${d} ${MONTH_SHORT[m - 1]} ${y}`; };
    return /^\d+$/.test(g.key) ? `Periode ${g.key}` : formatMonthLabel(g.key);
  }
  function periodeRange(g) {
    const f = (ymd) => { const [y, m, d] = String(ymd).split('-').map(Number); return `${d} ${MONTH_SHORT[m - 1]} ${y}`; };
    return `${f(g.min)} - ${f(g.max)}`;
  }
  function renderRiwayatPeriode() {
    const groups = getPeriodeGroups();
    const aktifKey = String(state.periodeAktif ?? '');
    return `
      <section class="screen">
        <header class="page-header">
          <button type="button" class="icon-circle-btn" data-action="back-anggaran" aria-label="Kembali">${ICONS.chevLeft}</button>
          <h1 class="page-title" style="flex:1;">Riwayat Periode</h1>
        </header>
        <button type="button" data-action="reset-periode" style="width:100%;margin:12px 0;padding:14px;border-radius:16px;border:1px solid rgba(255,90,90,.45);background:rgba(255,90,90,.12);color:#ff7a7a;font-weight:700;">Reset Periode</button>
        ${groups.length === 0 ? `<div class="empty-state"><div style="font-weight:700;color:#fff;">Belum ada periode</div></div>` :
        groups.map((g, i) => `
          <button type="button" class="budget-row" data-periode-key="${escapeHtml(g.key)}" style="width:100%;text-align:left;${g.key === aktifKey ? 'border:1px solid rgba(198,244,50,.5);' : ''}">
            <div class="budget-row__content">
              <div class="budget-row__top">
                <div>
                  <div class="budget-row__name">${periodeLabel(g)} ${g.key === aktifKey ? '<span class="badge-periode">BERJALAN</span>' : ''}</div>
                  <div class="budget-row__sub">${periodeRange(g)} • ${g.list.length} transaksi</div>
                </div>
                <span style="color:var(--text-secondary);">${ICONS.chevRight}</span>
              </div>
              <div class="budget-row__sub" style="margin-top:6px;">
                <span style="color:var(--lime);">↗ ${formatRp(g.masuk)}</span>
                &nbsp; <span style="color:#f87171;">↓ ${formatRp(g.keluar)}</span>
                &nbsp; Sisa <strong style="color:#fff;">${formatRp(g.masuk - g.keluar)}</strong>
              </div>
            </div>
          </button>`).join('')}
      </section>`;
  }
  function renderDetailPeriode() {
    const g = getPeriodeGroups().find((x) => x.key === String(state.periodeDetail));
    if (!g) return `<section class="screen"><div class="empty-state">Periode tidak ditemukan.</div></section>`;
    const list = g.list.slice().sort((a, b) => `${b.tanggal} ${b.jam}`.localeCompare(`${a.tanggal} ${a.jam}`));
    return `
      <section class="screen">
        <header class="page-header">
          <button type="button" class="icon-circle-btn" data-action="back-riwayat" aria-label="Kembali">${ICONS.chevLeft}</button>
          <h1 class="page-title" style="flex:1;">${periodeLabel(g)}</h1>
        </header>
        <div class="card periode-card">
          <div class="mini-stat__lbl">${periodeRange(g)}</div>
          <div class="periode-split" style="margin-top:8px;">
            <div><div class="mini-stat__lbl">↗ Pemasukan</div><div class="periode-val" style="color:var(--lime)">${formatRp(g.masuk)}</div></div>
            <div><div class="mini-stat__lbl">↓ Pengeluaran</div><div class="periode-val" style="color:#f87171">${formatRp(g.keluar)}</div></div>
          </div>
          <div class="section-head" style="margin-top:8px;"><span class="mini-stat__lbl">Sisa</span><strong style="color:var(--lime)">${formatRp(g.masuk - g.keluar)}</strong></div>
        </div>
        <div class="tx-list">
          ${list.map((tx) => { const isInc = tx.tipe === 'Pemasukan'; return `
            <button type="button" class="tx-row" data-tx-detail="${escapeHtml(tx.id || 'row_' + tx.rowNumber)}">
              ${renderCategoryBadge(tx.kategori, true)}
              <div class="tx-info">
                <div class="tx-title">${escapeHtml(tx.deskripsi || tx.kategori)}</div>
                <div class="tx-meta">${escapeHtml(tx.kategori)} • ${formatDateHeading(tx.tanggal)}</div>
              </div>
              <div class="tx-amount ${isInc ? 'is-income' : 'is-expense'}">${isInc ? '+ ' : '- '}${formatRp(tx.nominal)}</div>
            </button>`; }).join('')}
        </div>
      </section>`;
  }
  // ===================================================================
  // BOTTOM SHEETS (MODALS)
  // ===================================================================

  const backdrop = document.getElementById('sheet-backdrop');
  const sheetBody = document.getElementById('sheet-body');

  function openSheet(html, onBind) {
    sheetBody.innerHTML = html;
    backdrop.hidden = false;
    if (typeof onBind === 'function') onBind(sheetBody);
  }

  function closeSheet() {
    backdrop.hidden = true;
    sheetBody.innerHTML = '';
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeSheet();
  });

  function formatDigitsInput(val) {
    const digits = String(val || '').replace(/[^\d]/g, '');
    return digits ? digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '';
  }

  function parseDigitsInput(val) {
    return parseInt(String(val || '').replace(/[^\d]/g, ''), 10) || 0;
  }

  function openTransactionModal(opts = {}) {
    const editing = opts.tx || null;
    const now = new Date();
    let draft = {
      tipe: editing ? editing.tipe : (opts.tipe || 'Pengeluaran'),
      nominal: editing ? editing.nominal : 0,
      deskripsi: editing ? editing.deskripsi : '',
      kategori: editing ? editing.kategori : (opts.kategori || (opts.tipe === 'Pemasukan' ? 'Gaji' : 'Makan & Minum')),
      metode: editing ? editing.metode : (opts.metode || 'QRIS'),
      tanggal: editing ? editing.tanggal : toYMD(now),
      jam: editing ? (editing.jam || `${pad2(now.getHours())}:${pad2(now.getMinutes())}`) : `${pad2(now.getHours())}:${pad2(now.getMinutes())}`,
    };

    const renderForm = () => {
      const orderedCats = draft.tipe === 'Pemasukan'
        ? [...INCOME_CATEGORIES, ...KATEGORI_LIST.filter((c) => !INCOME_CATEGORIES.includes(c))]
        : [...KATEGORI_LIST.filter((c) => !['Gaji', 'Bonus', 'Usaha'].includes(c)), 'Gaji', 'Bonus', 'Usaha'];

      openSheet(`
        <div class="sheet-header">
          <h3 class="sheet-title">${editing ? 'Edit Transaksi' : 'Tambah Transaksi'}</h3>
          <button type="button" class="sheet-close" data-close>×</button>
        </div>

        ${!editing ? `
          <div class="quick-parse-box">
            <input id="qp-input" type="text" placeholder="Ketik cepat: makan 25rb qris / + gaji 5jt" />
            <button type="button" class="quick-parse-btn" id="qp-btn">Auto Isi</button>
          </div>
        ` : ''}

        <div class="segmented">
          <button type="button" class="segmented__btn ${draft.tipe === 'Pengeluaran' ? 'is-active-expense' : ''}" data-tipe="Pengeluaran">Pengeluaran</button>
          <button type="button" class="segmented__btn ${draft.tipe === 'Pemasukan' ? 'is-active-income' : ''}" data-tipe="Pemasukan">Pemasukan</button>
        </div>

        <div class="form-group">
          <label class="form-label" for="tx-amount">Nominal</label>
          <div class="amount-input-wrap">
            <span class="amount-input-prefix">Rp</span>
            <input id="tx-amount" type="text" inputmode="numeric" class="amount-input-field" placeholder="0" value="${draft.nominal ? formatDigitsInput(draft.nominal) : ''}" />
          </div>
          <div class="quick-amt-row">
            ${[10000, 25000, 50000, 100000, 500000].map((v) => `<button type="button" class="quick-amt-pill" data-add-amt="${v}">+${v >= 1000 ? v / 1000 + 'rb' : v}</button>`).join('')}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="tx-desc">Deskripsi</label>
          <input id="tx-desc" type="text" class="form-input" placeholder="Contoh: Makan siang nasi padang" value="${escapeHtml(draft.deskripsi)}" />
        </div>

        <div class="form-group">
          <label class="form-label">Kategori</label>
          <div class="chip-grid">
            ${orderedCats.map((k) => `<button type="button" class="pick-chip ${draft.kategori === k ? 'is-selected' : ''}" data-pick-cat="${escapeHtml(k)}">${escapeHtml(k)}</button>`).join('')}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Metode Pembayaran</label>
          <div class="chip-grid">
            ${METODE_LIST.map((mt) => `<button type="button" class="pick-chip ${draft.metode === mt ? 'is-selected' : ''}" data-pick-metode="${escapeHtml(mt)}">${escapeHtml(mt)}</button>`).join('')}
          </div>
        </div>

        <div class="two-col">
          <div class="form-group">
            <label class="form-label" for="tx-date">Tanggal</label>
            <input id="tx-date" type="date" class="form-input" value="${escapeHtml(draft.tanggal)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="tx-time">Jam</label>
            <input id="tx-time" type="time" class="form-input" value="${escapeHtml(draft.jam)}" />
          </div>
        </div>

        <button type="button" id="tx-save-btn" class="btn btn-primary" style="margin-top:4px;">
          ${editing ? 'Simpan Perubahan' : 'Simpan Transaksi'}
        </button>
      `, (root) => {
        const readInputs = () => {
          const amtEl = root.querySelector('#tx-amount');
          if (amtEl) draft.nominal = parseDigitsInput(amtEl.value);
          const descEl = root.querySelector('#tx-desc');
          if (descEl) draft.deskripsi = descEl.value;
          const dateEl = root.querySelector('#tx-date');
          if (dateEl) draft.tanggal = dateEl.value;
          const timeEl = root.querySelector('#tx-time');
          if (timeEl) draft.jam = timeEl.value;
        };

        root.querySelector('[data-close]').addEventListener('click', closeSheet);

        const amtInput = root.querySelector('#tx-amount');
        amtInput.addEventListener('input', () => {
          amtInput.value = formatDigitsInput(amtInput.value);
          draft.nominal = parseDigitsInput(amtInput.value);
        });

        root.querySelectorAll('[data-add-amt]').forEach((btn) => {
          btn.addEventListener('click', () => {
            readInputs();
            draft.nominal += Number(btn.dataset.addAmt);
            amtInput.value = formatDigitsInput(draft.nominal);
          });
        });

        root.querySelectorAll('[data-tipe]').forEach((btn) => {
          btn.addEventListener('click', () => {
            readInputs();
            draft.tipe = btn.dataset.tipe;
            if (draft.tipe === 'Pemasukan' && !INCOME_CATEGORIES.includes(draft.kategori)) {
              draft.kategori = 'Gaji';
            } else if (draft.tipe === 'Pengeluaran' && ['Gaji', 'Bonus', 'Usaha'].includes(draft.kategori)) {
              draft.kategori = 'Makan & Minum';
            }
            renderForm();
          });
        });

        root.querySelectorAll('[data-pick-cat]').forEach((btn) => {
          btn.addEventListener('click', () => {
            readInputs();
            draft.kategori = btn.dataset.pickCat;
            renderForm();
          });
        });

        root.querySelectorAll('[data-pick-metode]').forEach((btn) => {
          btn.addEventListener('click', () => {
            readInputs();
            draft.metode = btn.dataset.pickMetode;
            renderForm();
          });
        });

        const qpBtn = root.querySelector('#qp-btn');
        if (qpBtn) {
          const runParse = () => {
            const raw = root.querySelector('#qp-input').value;
            const parsed = parseQuickText(raw);
            if (!parsed) {
              showToast('Nominal tidak ditemukan. Contoh: kopi 18rb qris', true);
              return;
            }
            draft = { ...draft, ...parsed };
            renderForm();
            showToast('Berhasil diurai otomatis!');
          };
          qpBtn.addEventListener('click', runParse);
          root.querySelector('#qp-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              runParse();
            }
          });
        }

        root.querySelector('#tx-save-btn').addEventListener('click', async () => {
          readInputs();
          if (!draft.nominal || draft.nominal <= 0) {
            showToast('Masukkan nominal lebih dari Rp0.', true);
            return;
          }
          const finalTx = {
            tanggal: /^\d{4}-\d{2}-\d{2}$/.test(draft.tanggal) ? draft.tanggal : toYMD(new Date()),
            jam: /^\d{2}:\d{2}$/.test(draft.jam) ? draft.jam : '00:00',
            tipe: draft.tipe,
            nominal: draft.nominal,
            kategori: draft.kategori,
            deskripsi: draft.deskripsi.trim() || draft.kategori,
            metode: draft.metode,
            bulan: (draft.tanggal || toYMD(new Date())).slice(0, 7),
          };

          const saveBtn = root.querySelector('#tx-save-btn');
          saveBtn.disabled = true;
          saveBtn.textContent = 'Menyimpan...';

          try {
            if (state.mode === 'live' && isLiveConfigured()) {
              if (editing) {
                await apiPost('updateTransaction', {
                  data: { ...finalTx, id: editing.id, rowNumber: editing.rowNumber },
                });
              } else {
                await apiPost('addTransaction', { data: finalTx });
              }
              await syncFromSheets(true);
              closeSheet();
              showToast(editing ? 'Transaksi diperbarui di Sheets!' : 'Tercatat di Google Sheets!');
            } else {
              if (editing) {
                const idx = state.transaksi.findIndex((x) => x.id === editing.id && x.rowNumber === editing.rowNumber);
                if (idx >= 0) state.transaksi[idx] = { ...editing, ...finalTx };
              } else {
                const nextRow = state.transaksi.reduce((mx, x) => Math.max(mx, x.rowNumber || 1), 1) + 1;
                state.transaksi.push({ id: 'demo_' + Date.now(), rowNumber: nextRow, ...finalTx });
              }
              state.selectedMonth = finalTx.bulan;
              persistState();
              closeSheet();
              renderCurrent();
              showToast(editing ? 'Transaksi diperbarui (Mode Demo).' : 'Transaksi ditambahkan (Mode Demo).');
            }
          } catch (err) {
            saveBtn.disabled = false;
            saveBtn.textContent = editing ? 'Simpan Perubahan' : 'Simpan Transaksi';
            showToast(err.message || 'Gagal menyimpan transaksi.', true);
          }
        });
      });
    };

    renderForm();
  }

  function openTxDetail(tx) {
    if (!tx) return;
    const isInc = tx.tipe === 'Pemasukan';
    openSheet(`
      <div class="sheet-header">
        <h3 class="sheet-title">Detail Transaksi</h3>
        <button type="button" class="sheet-close" data-close>×</button>
      </div>
      <div class="detail-hero">
        ${renderCategoryBadge(tx.kategori, true)}
        <div style="font-size:16px;font-weight:700;margin-top:4px;">${escapeHtml(tx.deskripsi || tx.kategori)}</div>
        <div class="detail-amount ${isInc ? 'is-income' : ''}">${isInc ? '+ ' : '- '}${formatRp(tx.nominal)}</div>
      </div>
      <div class="detail-rows">
        <div class="detail-row"><span>Tipe</span><span>${escapeHtml(tx.tipe)}</span></div>
        <div class="detail-row"><span>Kategori</span><span>${escapeHtml(tx.kategori)}</span></div>
        <div class="detail-row"><span>Metode</span><span>${escapeHtml(tx.metode)}</span></div>
        <div class="detail-row"><span>Tanggal</span><span>${formatDateHeading(tx.tanggal)} (${escapeHtml(tx.tanggal)})</span></div>
        <div class="detail-row"><span>Jam</span><span>${escapeHtml(tx.jam || '--:--')}</span></div>
        <div class="detail-row"><span>Sumber</span><span>${String(tx.id || '').startsWith('apk_') ? 'AuditKas App' : String(tx.id || '').startsWith('demo_') ? 'Data Demo' : 'Bot Telegram / Sheets'}</span></div>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-secondary" id="dt-edit">Edit</button>
        <button type="button" class="btn btn-danger" id="dt-delete">Hapus</button>
      </div>
    `, (root) => {
      root.querySelector('[data-close]').addEventListener('click', closeSheet);
      root.querySelector('#dt-edit').addEventListener('click', () => {
        openTransactionModal({ tx });
      });
      root.querySelector('#dt-delete').addEventListener('click', async () => {
        const delBtn = root.querySelector('#dt-delete');
        delBtn.disabled = true;
        delBtn.textContent = 'Menghapus...';
        try {
          if (state.mode === 'live' && isLiveConfigured()) {
            await apiPost('deleteTransaction', { id: tx.id, rowNumber: tx.rowNumber });
            await syncFromSheets(true);
            closeSheet();
            showToast('Transaksi dihapus dari Google Sheets.');
          } else {
            state.transaksi = state.transaksi.filter((x) => !(x.id === tx.id && x.rowNumber === tx.rowNumber));
            persistState();
            closeSheet();
            renderCurrent();
            showToast('Transaksi dihapus (Mode Demo).');
          }
        } catch (err) {
          delBtn.disabled = false;
          delBtn.textContent = 'Hapus';
          showToast(err.message || 'Gagal menghapus.', true);
        }
      });
    });
  }

  function openBudgetModal(defaultKategori = '') {
    const expenseCats = KATEGORI_LIST.filter((c) => !['Gaji', 'Bonus', 'Usaha'].includes(c));
    let selectedCat = defaultKategori || expenseCats[0];
    const existing = state.budgetRaw.find((b) => b.kategori === selectedCat);
    let amount = existing ? existing.budgetBulanan : 500000;

    openSheet(`
      <div class="sheet-header">
        <h3 class="sheet-title">${defaultKategori ? 'Ubah Budget Kategori' : 'Atur Budget Kategori'}</h3>
        <button type="button" class="sheet-close" data-close>×</button>
      </div>
      <div class="form-group">
        <label class="form-label" for="bd-cat">Kategori</label>
        <select id="bd-cat" class="form-select">
          ${expenseCats.map((c) => `<option value="${escapeHtml(c)}" ${c === selectedCat ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label" for="bd-amount">Batas Budget Bulanan</label>
        <div class="amount-input-wrap">
          <span class="amount-input-prefix">Rp</span>
          <input id="bd-amount" type="text" inputmode="numeric" class="amount-input-field" value="${formatDigitsInput(amount)}" />
        </div>
        <div class="quick-amt-row">
          ${[200000, 500000, 1000000, 1500000, 2000000].map((v) => `<button type="button" class="quick-amt-pill" data-set-amt="${v}">${formatRpShort(v)}</button>`).join('')}
        </div>
      </div>
      <button type="button" id="bd-save" class="btn btn-primary">Simpan Budget</button>
    `, (root) => {
      root.querySelector('[data-close]').addEventListener('click', closeSheet);
      const sel = root.querySelector('#bd-cat');
      const amt = root.querySelector('#bd-amount');

      sel.addEventListener('change', () => {
        selectedCat = sel.value;
        const found = state.budgetRaw.find((b) => b.kategori === selectedCat);
        amt.value = formatDigitsInput(found ? found.budgetBulanan : 500000);
      });
      amt.addEventListener('input', () => {
        amt.value = formatDigitsInput(amt.value);
      });
      root.querySelectorAll('[data-set-amt]').forEach((b) => {
        b.addEventListener('click', () => {
          amt.value = formatDigitsInput(b.dataset.setAmt);
        });
      });

      root.querySelector('#bd-save').addEventListener('click', async () => {
        const kategori = sel.value;
        const budgetBulanan = parseDigitsInput(amt.value);
        if (budgetBulanan <= 0) {
          showToast('Masukkan batas budget lebih dari Rp0.', true);
          return;
        }
        const btn = root.querySelector('#bd-save');
        btn.disabled = true;
        btn.textContent = 'Menyimpan...';
        try {
          if (state.mode === 'live' && isLiveConfigured()) {
            await apiPost('upsertBudget', { kategori, budgetBulanan });
            await syncFromSheets(true);
            closeSheet();
            showToast(`Budget ${kategori} diperbarui di Sheets!`);
          } else {
            const idx = state.budgetRaw.findIndex((b) => b.kategori === kategori);
            if (idx >= 0) state.budgetRaw[idx].budgetBulanan = budgetBulanan;
            else state.budgetRaw.push({ kategori, budgetBulanan });
            persistState();
            closeSheet();
            renderCurrent();
            showToast(`Budget ${kategori} disimpan (Mode Demo).`);
          }
        } catch (err) {
          btn.disabled = false;
          btn.textContent = 'Simpan Budget';
          showToast(err.message || 'Gagal menyimpan budget.', true);
        }
      });
    });
  }

  function openMonthPicker() {
    let pickerYear = Number(state.selectedMonth.slice(0, 4));
    const curM = Number(state.selectedMonth.slice(5, 7));

    const draw = () => {
      openSheet(`
        <div class="sheet-header">
          <h3 class="sheet-title">Pilih Bulan Laporan</h3>
          <button type="button" class="sheet-close" data-close>×</button>
        </div>
        <div class="year-switch">
          <button type="button" class="icon-circle-btn" id="yr-prev">${ICONS.chevLeft}</button>
          <strong>${pickerYear}</strong>
          <button type="button" class="icon-circle-btn" id="yr-next">${ICONS.chevRight}</button>
        </div>
        <div class="month-grid">
          ${MONTH_SHORT.map((mn, i) => {
            const ym = `${pickerYear}-${pad2(i + 1)}`;
            return `<button type="button" class="month-btn ${ym === state.selectedMonth ? 'is-active' : ''}" data-pick-ym="${ym}">${mn}</button>`;
          }).join('')}
        </div>
      `, (root) => {
        root.querySelector('[data-close]').addEventListener('click', closeSheet);
        root.querySelector('#yr-prev').addEventListener('click', () => { pickerYear -= 1; draw(); });
        root.querySelector('#yr-next').addEventListener('click', () => { pickerYear += 1; draw(); });
        root.querySelectorAll('[data-pick-ym]').forEach((b) => {
          b.addEventListener('click', () => {
            state.selectedMonth = b.dataset.pickYm;
            state.activeCashflowIdx = null;
            closeSheet();
            renderCurrent();
          });
        });
      });
    };
    void curM;
    draw();
  }

  function openFilterSheet() {
    openSheet(`
      <div class="sheet-header">
        <h3 class="sheet-title">Filter & Urutkan</h3>
        <button type="button" class="sheet-close" data-close>×</button>
      </div>
      <div class="form-group">
        <label class="form-label">Urutkan</label>
        <div class="chip-grid">
          ${[
            ['newest', 'Terbaru'],
            ['oldest', 'Terlama'],
            ['highest', 'Terbesar'],
            ['lowest', 'Terkecil'],
          ].map(([val, lbl]) => `<button type="button" class="pick-chip ${state.txSort === val ? 'is-selected' : ''}" data-sort="${val}">${lbl}</button>`).join('')}
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Filter Kategori</label>
        <div class="chip-grid">
          <button type="button" class="pick-chip ${!state.txCategoryFilter ? 'is-selected' : ''}" data-fcat="">Semua</button>
          ${KATEGORI_LIST.map((k) => `<button type="button" class="pick-chip ${state.txCategoryFilter === k ? 'is-selected' : ''}" data-fcat="${escapeHtml(k)}">${escapeHtml(k)}</button>`).join('')}
        </div>
      </div>
      <button type="button" class="btn btn-primary" id="apply-filter">Terapkan Filter</button>
    `, (root) => {
      root.querySelector('[data-close]').addEventListener('click', closeSheet);
      root.querySelectorAll('[data-sort]').forEach((b) => {
        b.addEventListener('click', () => {
          state.txSort = b.dataset.sort;
          openFilterSheet();
        });
      });
      root.querySelectorAll('[data-fcat]').forEach((b) => {
        b.addEventListener('click', () => {
          state.txCategoryFilter = b.dataset.fcat;
          openFilterSheet();
        });
      });
      root.querySelector('#apply-filter').addEventListener('click', () => {
        closeSheet();
        renderCurrent();
      });
    });
  }

  function openAlertsSheet() {
    const m = computeMetrics(state.selectedMonth);
    openSheet(`
      <div class="sheet-header">
        <h3 class="sheet-title">Notifikasi Budget</h3>
        <button type="button" class="sheet-close" data-close>×</button>
      </div>
      ${m.alerts.length === 0 ? `
        <div class="empty-state">
          <div class="empty-state__icon">✅</div>
          <div style="font-weight:700;color:#fff;">Semua budget aman!</div>
          <div style="font-size:12.5px;">Belum ada kategori yang mencapai 80% di periode ini.</div>
        </div>
      ` : m.alerts.map((a) => `
        <div class="tx-row" style="cursor:default;">
          ${renderCategoryBadge(a.kategori, false)}
          <div class="tx-info">
            <div class="tx-title">${escapeHtml(a.kategori)} (${a.persentase}%)</div>
            <div class="tx-meta">${a.status === 'Overbudget' ? 'Melebihi batas!' : 'Mendekati batas'} • ${formatRp(a.terpakai)} / ${formatRp(a.budgetBulanan)}</div>
          </div>
          <span class="status-badge ${a.status === 'Overbudget' ? 'is-error' : 'is-demo'}" style="margin-top:0;">${a.status}</span>
        </div>
      `).join('')}
      ${state.mode === 'demo' ? `
        <button type="button" class="btn btn-primary" id="alert-connect">Hubungkan ke Google Sheets</button>
      ` : ''}
    `, (root) => {
      root.querySelector('[data-close]').addEventListener('click', closeSheet);
      const btn = root.querySelector('#alert-connect');
      if (btn) btn.addEventListener('click', () => { closeSheet(); switchTab('profil'); });
    });
  }

  function openMethodsSheet() {
    const m = computeMetrics(state.selectedMonth);
    const entries = Object.entries(m.byMethod).sort((a, b) => b[1] - a[1]);
    openSheet(`
      <div class="sheet-header">
        <h3 class="sheet-title">Pengeluaran per Metode</h3>
        <button type="button" class="sheet-close" data-close>×</button>
      </div>
      <div style="font-size:12.5px;color:var(--text-secondary);">Rekap bulan ${formatMonthLabel(state.selectedMonth)}</div>
      ${entries.length === 0 ? `
        <div class="empty-state"><div style="font-size:13px;">Belum ada data pengeluaran bulan ini.</div></div>
      ` : entries.map(([mt, val]) => {
        const pct = m.monthExpense > 0 ? Math.round((val / m.monthExpense) * 100) : 0;
        return `
          <div class="budget-row" data-jump-method="${escapeHtml(mt)}">
            <div class="budget-row__content">
              <div class="budget-row__top">
                <div class="budget-row__name">${escapeHtml(mt)}</div>
                <div class="budget-row__pct">${formatRp(val)} (${pct}%)</div>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${pct}%;background:linear-gradient(90deg,#8b5cf6,#c6f432);"></div>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    `, (root) => {
      root.querySelector('[data-close]').addEventListener('click', closeSheet);
      root.querySelectorAll('[data-jump-method]').forEach((el) => {
        el.addEventListener('click', () => {
          state.txFilter = ['QRIS', 'Cash', 'Transfer', 'E-Wallet'].includes(el.dataset.jumpMethod)
            ? el.dataset.jumpMethod
            : 'Semua';
          closeSheet();
          switchTab('transaksi');
        });
      });
    });
  }

  function openAuditInsightSheet() {
    const m = computeMetrics(state.selectedMonth);
    const statusKeuangan = m.monthIncome === 0
      ? 'Belum Ada Pemasukan'
      : m.monthExpense > m.monthIncome
      ? 'Defisit'
      : m.savingsRate >= 20
      ? 'Sehat'
      : 'Waspada';

    openSheet(`
      <div class="sheet-header">
        <h3 class="sheet-title">Ringkasan AuditKas</h3>
        <button type="button" class="sheet-close" data-close>×</button>
      </div>
      <div style="font-size:12.5px;color:var(--text-secondary);">Analisis otomatis bulan ${formatMonthLabel(state.selectedMonth)}</div>
      <div class="detail-rows">
        <div class="detail-row"><span>Status Keuangan</span><span style="color:${statusKeuangan === 'Sehat' ? 'var(--lime)' : statusKeuangan === 'Defisit' ? 'var(--danger)' : 'var(--amber)'};">${statusKeuangan}</span></div>
        <div class="detail-row"><span>Total Pemasukan</span><span style="color:var(--lime);">${formatRp(m.monthIncome)}</span></div>
        <div class="detail-row"><span>Total Pengeluaran</span><span>${formatRp(m.monthExpense)}</span></div>
        <div class="detail-row"><span>Selisih / Sisa Kas</span><span>${formatRp(m.monthNet)}</span></div>
        <div class="detail-row"><span>Rasio Tabungan</span><span>${m.savingsRate.toFixed(1).replace('.', ',')}%</span></div>
        <div class="detail-row"><span>Rata-rata Keluar / Hari</span><span>${formatRp(m.avgDailyExpense)}</span></div>
        <div class="detail-row"><span>Prediksi Akhir Bulan</span><span>${formatRp(m.predictedMonthExpense)}</span></div>
      </div>
      <button type="button" class="btn btn-primary" data-close>Tutup</button>
    `, (root) => {
      root.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeSheet));
    });
  }

  function openBudgetMenuSheet() {
    openSheet(`
      <div class="sheet-header">
        <h3 class="sheet-title">Menu Anggaran</h3>
        <button type="button" class="sheet-close" data-close>×</button>
      </div>
      <button type="button" class="btn btn-primary" id="bm-add">+ Tambah / Ubah Budget Kategori</button>
      <button type="button" class="btn btn-secondary" id="bm-month">Pilih Bulan (${formatMonthLabel(state.selectedMonth)})</button>
      <button type="button" class="btn btn-secondary" id="bm-sync">Sinkronkan Sekarang</button>
    `, (root) => {
      root.querySelector('[data-close]').addEventListener('click', closeSheet);
      root.querySelector('#bm-add').addEventListener('click', () => openBudgetModal());
      root.querySelector('#bm-month').addEventListener('click', openMonthPicker);
      root.querySelector('#bm-sync').addEventListener('click', () => { closeSheet(); syncFromSheets(false); });
    });
  }

  function openGuideSheet() {
    openSheet(`
      <div class="sheet-header">
        <h3 class="sheet-title">Panduan Koneksi Sheets</h3>
        <button type="button" class="sheet-close" data-close>×</button>
      </div>
      <ol class="guide-list">
        <li>Buka Google Sheets → <strong>Ekstensi → Apps Script</strong>.</li>
        <li>Tambahkan <code>APP_API_KEY</code> di <code>CONFIG</code> dan tempel kode dari file <code>google-apps-script/AuditKas_ApiPatch.gs</code> (sudah melayani Bot Telegram & APK sekaligus).</li>
        <li>Klik <strong>Terapkan → Kelola deployment → Edit → Versi baru → Terapkan</strong> (URL Web App tetap sama).</li>
        <li>Salin URL berakhiran <code>/exec</code> & <code>APP_API_KEY</code> ke halaman <strong>Profil</strong> AuditKas, lalu tekan <strong>Tes Koneksi & Sinkronkan</strong>.</li>
      </ol>
      <button type="button" class="btn btn-primary" data-close>Mengerti</button>
    `, (root) => {
      root.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeSheet));
    });
  }
  function openSettingsSheet() {
    openSheet(`
      <div class="sheet-header"><h3 class="sheet-title">Pengaturan</h3><button type="button" class="sheet-close" data-close>×</button></div>
      <div class="form-group"><label class="form-label">Nama Tampilan</label><input id="cfg-name" type="text" class="form-input" value="${escapeHtml(state.settings.userName)}" /></div>
      <div class="form-group"><label class="form-label">URL Web App (/exec)</label><input id="cfg-url" type="url" class="form-input" value="${escapeHtml(state.settings.webAppUrl)}" placeholder="https://script.google.com/macros/s/.../exec" /></div>
      <div class="form-group"><label class="form-label">APP_API_KEY</label><input id="cfg-key" type="password" class="form-input" value="${escapeHtml(state.settings.apiKey)}" /></div>
      ${state.syncError ? `<div style="font-size:12px;color:var(--danger);">${escapeHtml(state.syncError)}</div>` : ''}
      <button type="button" class="btn btn-primary" id="set-sync">Tes Koneksi & Sinkronkan</button>
      <div class="btn-row">
        <button type="button" class="btn btn-secondary" id="set-save">Simpan Saja</button>
        <button type="button" class="btn btn-secondary" id="set-demo">Pakai Demo</button>
      </div>
      <div class="toggle-row"><div><div class="toggle-row__title">Sembunyikan saldo default</div></div>
        <label class="switch"><input type="checkbox" id="pref-hide" ${state.settings.hideByDefault ? 'checked' : ''} /><span class="switch-slider"></span></label></div>
      <div class="toggle-row"><div><div class="toggle-row__title">Sinkron otomatis</div></div>
        <label class="switch"><input type="checkbox" id="pref-autosync" ${state.settings.autoSync ? 'checked' : ''} /><span class="switch-slider"></span></label></div>
      <button type="button" class="btn btn-danger" id="set-reset">Reset Cache Lokal</button>
    `, (root) => {
      root.querySelector('[data-close]').addEventListener('click', closeSheet);
      const readCfg = () => {
        const name = root.querySelector('#cfg-name').value.trim();
        if (name) state.settings.userName = name;
        state.settings.webAppUrl = root.querySelector('#cfg-url').value.trim();
        state.settings.apiKey = root.querySelector('#cfg-key').value.trim();
        persistState();
      };
      root.querySelector('#set-sync').addEventListener('click', () => { readCfg(); closeSheet(); syncFromSheets(false); });
      root.querySelector('#set-save').addEventListener('click', () => { readCfg(); closeSheet(); renderCurrent(); showToast('Pengaturan disimpan.'); });
      root.querySelector('#set-demo').addEventListener('click', () => {
        const demo = createDemoData();
        state.mode = 'demo'; state.syncStatus = 'idle'; state.syncError = '';
        state.transaksi = demo.transaksi; state.budgetRaw = demo.budgetRaw; state.periodeAktif = 0;
        persistState(); closeSheet(); renderCurrent(); showToast('Beralih ke Data Demo.');
      });
      root.querySelector('#pref-hide').addEventListener('change', (e) => { state.settings.hideByDefault = e.target.checked; state.hideBalance = e.target.checked; persistState(); });
      root.querySelector('#pref-autosync').addEventListener('change', (e) => { state.settings.autoSync = e.target.checked; persistState(); });
      root.querySelector('#set-reset').addEventListener('click', () => { localStorage.removeItem(STORAGE_KEY); state = defaultState(); closeSheet(); renderCurrent(); showToast('Cache lokal direset.'); });
    });
  }

  function openHelpSheet() {
    openGuideSheet();
  }

  function exportCsv() {
    const header = ['Tanggal', 'Jam', 'Tipe', 'Nominal', 'Kategori', 'Deskripsi', 'Metode', 'Bulan'];
    const rows = state.transaksi.map((t) =>
      [t.tanggal, t.jam, t.tipe, t.nominal, t.kategori, `"${String(t.deskripsi || '').replace(/"/g, '""')}"`, t.metode, t.bulan].join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AuditKas_${toYMD(new Date())}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('File CSV berhasil diunduh.');
  }

  // ===================================================================
  // MAIN RENDER & EVENT BINDING
  // ===================================================================

  const appContent = document.getElementById('app-content');

  function switchTab(tab) {
    state.tab = tab;
    document.querySelectorAll('.nav-item').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.tab === tab);
    });
    renderCurrent();
    appContent.scrollTop = 0;
  }

  function renderNavIcons() {
    document.querySelectorAll('.nav-icon[data-lucide]').forEach((el) => {
      const k = el.dataset.lucide;
      if (ICONS[k]) el.innerHTML = ICONS[k];
    });
  }

  function renderCurrent() {
    // Keep active search input focus if re-rendering on typing
    const activeId = document.activeElement?.id;
    const caret = activeId === 'tx-search-input' ? document.activeElement.selectionStart : null;

    if (state.tab === 'beranda') appContent.innerHTML = renderBeranda();
    else if (state.tab === 'transaksi') appContent.innerHTML = renderTransaksi();
    else if (state.tab === 'anggaran') appContent.innerHTML = renderAnggaran();     
    else if (state.tab === 'riwayat-periode') appContent.innerHTML = renderRiwayatPeriode();    
    else if (state.tab === 'detail-periode') appContent.innerHTML = renderDetailPeriode();
    else appContent.innerHTML = renderProfil();

    bindScreenEvents();
     setTimeout(animateBalance, 800);

    if (activeId === 'tx-search-input') {
      const inp = document.getElementById('tx-search-input');
      if (inp) {
        inp.focus();
        if (caret !== null) inp.setSelectionRange(caret, caret);
      }
    }
  }

  function bindScreenEvents() {
    appContent.querySelectorAll('[data-action]').forEach((el) => {
      el.addEventListener('click', () => {
        const act = el.dataset.action;
        if (act === 'go-profil') switchTab('profil');
        else if (act === 'toggle-hide') { state.hideBalance = !state.hideBalance; renderCurrent(); }
        else if (act === 'quick-income') openTransactionModal({ tipe: 'Pemasukan', kategori: 'Gaji', metode: 'Transfer' });
        else if (act === 'quick-expense') openTransactionModal({ tipe: 'Pengeluaran', kategori: 'Makan & Minum', metode: 'Cash' });
        else if (act === 'quick-qris') openTransactionModal({ tipe: 'Pengeluaran', kategori: 'Makan & Minum', metode: 'QRIS' });
        else if (act === 'open-methods') openMethodsSheet();
        else if (act === 'pick-month') openMonthPicker();
        else if (act === 'see-all-expense') { state.txFilter = 'Pengeluaran'; switchTab('transaksi'); }
        else if (act === 'open-alerts') openAlertsSheet();
        else if (act === 'sync-now') syncFromSheets(false);
        else if (act === 'clear-search') { state.txSearch = ''; renderCurrent(); }
        else if (act === 'open-tx-filter') openFilterSheet();
        else if (act === 'clear-cat-filter') { state.txCategoryFilter = ''; renderCurrent(); }
        else if (act === 'budget-menu') openBudgetMenuSheet();
        else if (act === 'open-periode') { state.tab = 'riwayat-periode'; renderCurrent(); appContent.scrollTop = 0; }
      else if (act === 'reset-periode') {
  if (confirm('Mulai periode baru? Budget reset, data lama tetap aman.')) {
    apiPost('mulaiUlangPeriode', {})
      .then((hasil) => {
        state.periodeAktif = hasil.periodeAktif;
        alert('Mulai Periode ' + hasil.periodeAktif);
        location.reload();
      })
      .catch((e) => alert(e.message));
  }
}
        else if (act === 'back-anggaran') switchTab('anggaran');
        else if (act === 'back-riwayat') { state.tab = 'riwayat-periode'; renderCurrent(); appContent.scrollTop = 0; }
        else if (act === 'add-budget') openBudgetModal();
        else if (act === 'toggle-all-budget') {
          if (state.budgetRaw.length > 5) {
            state.showAllBudgets = !state.showAllBudgets;
            renderCurrent();
          } else {
            openBudgetModal();
          }
        }
        else if (act === 'open-audit-insight') openAuditInsightSheet();
        else if (act === 'analisa-ai') analisaAI();
        else if (act === 'tanya-ai') tanyaAI();
        else if (act === 'export-csv') exportCsv();
        else if (act === 'open-guide') openGuideSheet();
        else if (act === 'toggle-key-vis') {
          const inp = document.getElementById('cfg-key');
          if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
        }
        else if (act === 'save-profile-only') {
          const name = document.getElementById('cfg-name')?.value.trim();
          if (name) state.settings.userName = name;
          state.settings.webAppUrl = document.getElementById('cfg-url')?.value.trim() || '';
          state.settings.apiKey = document.getElementById('cfg-key')?.value.trim() || '';
          persistState();
          renderCurrent();
          showToast('Profil & pengaturan disimpan.');
        }
        else if (act === 'save-and-sync') {
          const name = document.getElementById('cfg-name')?.value.trim();
          if (name) state.settings.userName = name;
          state.settings.webAppUrl = document.getElementById('cfg-url')?.value.trim() || '';
          state.settings.apiKey = document.getElementById('cfg-key')?.value.trim() || '';
          persistState();
          syncFromSheets(false);
        }
        else if (act === 'use-demo-mode') {
          const demo = createDemoData();
          state.mode = 'demo';
          state.syncStatus = 'idle';
          state.syncError = '';
          state.transaksi = demo.transaksi;
          state.budgetRaw = demo.budgetRaw;
          persistState();
          renderCurrent();
          showToast('Beralih ke Data Demo.');
        }
        else if (act === 'reset-local') {
          localStorage.removeItem(STORAGE_KEY);
          state = defaultState();
          renderCurrent();
          showToast('Cache lokal berhasil direset.');
        }
        else if (act === 'change-avatar') {
          document.getElementById('avatar-file-input')?.click();
        }
                 else if (act === 'avatar-tap') {
          el.classList.remove('is-wiggle');
          void el.offsetWidth;
          el.classList.add('is-wiggle');
          for (let i = 0; i < 7; i++) {
            const s = document.createElement('span');
            s.className = 'spark';
            s.textContent = '✦';
            s.style.setProperty('--dx', `${(Math.random() - 0.5) * 110}px`);
            s.style.setProperty('--dy', `${(Math.random() - 0.5) * 110}px`);
            el.appendChild(s);
            setTimeout(() => s.remove(), 850);
          }
        }
        else if (act === 'coin-tap') {
          el.classList.remove('is-spin');
          void el.offsetWidth;
          el.classList.add('is-spin');
        }
        else if (act === 'open-settings') openSettingsSheet();
        else if (act === 'open-help') openHelpSheet();
      });
    });

       // Donut interactive segments
    appContent.querySelectorAll('[data-donut-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        const i = Number(el.dataset.donutIdx);
        state.donutSel = state.donutSel === i ? null : i;
        renderCurrent();
      });
    });
    // Transaction filter chips
    appContent.querySelectorAll('[data-tx-filter]').forEach((el) => {
      el.addEventListener('click', () => {
        state.txFilter = el.dataset.txFilter;
        renderCurrent();
      });
    });

    // Live search input
    const searchInput = appContent.querySelector('#tx-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.txSearch = searchInput.value;
        renderCurrent();
      });
    }
         const askInput = appContent.querySelector('#ai-ask-input');
    if (askInput) {
      askInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          tanyaAI();
        }
      });
    }

    // Transaction row tap
    appContent.querySelectorAll('[data-tx-detail]').forEach((el) => {
      el.addEventListener('click', () => {
        const key = el.dataset.txDetail;
        const tx = state.transaksi.find((t) => (t.id || 'row_' + t.rowNumber) === key);
        openTxDetail(tx);
      });
    });

    appContent.querySelectorAll('[data-periode-key]').forEach((el) => {
      el.addEventListener('click', () => {
        state.periodeDetail = el.dataset.periodeKey;
        state.tab = 'detail-periode';
        renderCurrent();
        appContent.scrollTop = 0;
      });
    });
     // Budget row tap
    appContent.querySelectorAll('[data-edit-budget]').forEach((el) => {
      el.addEventListener('click', () => openBudgetModal(el.dataset.editBudget));
    });

    // Preference toggles
    const prefHide = appContent.querySelector('#pref-hide');
    if (prefHide) {
      prefHide.addEventListener('change', () => {
        state.settings.hideByDefault = prefHide.checked;
        state.hideBalance = prefHide.checked;
        persistState();
      });
    }
    const prefAuto = appContent.querySelector('#pref-autosync');
    if (prefAuto) {
      prefAuto.addEventListener('change', () => {
        state.settings.autoSync = prefAuto.checked;
        persistState();
      });
    }

    // Avatar upload with auto-resize
    const avatarFile = appContent.querySelector('#avatar-file-input');
    if (avatarFile) {
      avatarFile.addEventListener('change', () => {
        const file = avatarFile.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const sz = 160;
            canvas.width = sz;
            canvas.height = sz;
            const ctx = canvas.getContext('2d');
            const minSide = Math.min(img.width, img.height);
            const sx = (img.width - minSide) / 2;
            const sy = (img.height - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, sz, sz);
            state.settings.avatar = canvas.toDataURL('image/jpeg', 0.86);
            persistState();
            renderCurrent();
            showToast('Foto profil diperbarui.');
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    }
  }

  // Boot app
  function init() {
    renderNavIcons();
    const fabBtn = document.getElementById('fab-add');
    const pasangKoinFab = () => { if (fabBtn) fabBtn.innerHTML = renderCoinMascot(); };
    pasangKoinFab();
    setInterval(pasangKoinFab, 60000);
    document.querySelectorAll('.nav-item').forEach((el) => {
      el.addEventListener('click', () => switchTab(el.dataset.tab));
    });
    document.getElementById('fab-add').addEventListener('click', () => {
      openTransactionModal({ tipe: 'Pengeluaran', kategori: 'Makan & Minum', metode: 'QRIS' });
    });

    renderCurrent();

    // Hide splash smoothly
    setTimeout(() => {
      document.getElementById('splash')?.classList.add('is-hidden');
    }, 2000);

    // Register Service Worker for offline PWA / APK
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }

    // Auto-sync on startup if live configured
    if (state.mode === 'live' && isLiveConfigured() && state.settings.autoSync) {
      syncFromSheets(true);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
