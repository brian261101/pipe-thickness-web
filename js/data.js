/* Dữ liệu tra cứu: kích thước ống, bộ tiêu chuẩn và các HỆ SỐ đi vào công thức
   chiều dày (E theo kiểu mối hàn dọc, F, chiều sâu ren, dung sai chế tạo).

   CẢNH BÁO: các bảng dưới đây là DỮ LIỆU THAM KHẢO để điền nhanh, phải đối
   chiếu bản tiêu chuẩn mà dự án áp dụng. Mọi hệ số đều sửa tay được.
   Ứng suất S không có sẵn — xem js/materials.js. */
(function (root) {
  'use strict';

  const DISCLAIMER =
    'Bảng kích thước chỉ để điền nhanh — phải đối chiếu ASME B36.10M / B36.19M ' +
    'bản hiện hành. S, E, W, Y phải đối chiếu bản tiêu chuẩn dự án áp dụng.';

  /* Thứ tự kích cỡ phải liệt kê tường minh: Object.keys() đưa các khoá dạng số
     nguyên lên trước. */
  const NPS_LIST = ['1/8', '1/4', '3/8', '1/2', '3/4', '1', '1-1/4', '1-1/2', '2', '2-1/2', '3', '3-1/2', '4', '5', '6', '8', '10', '12',
    '14', '16', '18', '20', '22', '24', '26', '28', '30', '32', '34', '36', '38', '40', '42', '44', '46', '48'];

  /* Đường kính ngoài [mm] — chung cho B36.10M và B36.19M */
  const OD = {
    '1/8': 10.3, '1/4': 13.7, '3/8': 17.1, '1/2': 21.3, '3/4': 26.7, '1': 33.4, '1-1/4': 42.2, '1-1/2': 48.3,
    '2': 60.3, '2-1/2': 73, '3': 88.9, '3-1/2': 101.6, '4': 114.3, '5': 141.3, '6': 168.3, '8': 219.1,
    '10': 273.1, '12': 323.9, '14': 355.6, '16': 406.4, '18': 457, '20': 508, '22': 559, '24': 610,
    '26': 660, '28': 711, '30': 762, '32': 813, '34': 864, '36': 914, '38': 965, '40': 1016,
    '42': 1067, '44': 1118, '46': 1168, '48': 1219
  };

  const DN = {
    '1/8': 6, '1/4': 8, '3/8': 10, '1/2': 15, '3/4': 20, '1': 25, '1-1/4': 32, '1-1/2': 40,
    '2': 50, '2-1/2': 65, '3': 80, '3-1/2': 90, '4': 100, '5': 125, '6': 150, '8': 200,
    '10': 250, '12': 300, '14': 350, '16': 400, '18': 450, '20': 500, '22': 550, '24': 600,
    '26': 650, '28': 700, '30': 750, '32': 800, '34': 850, '36': 900, '38': 950, '40': 1000,
    '42': 1050, '44': 1100, '46': 1150, '48': 1200
  };

  /* Chiều dày danh nghĩa [mm]. Cột có đuôi S theo B36.19M, còn lại B36.10M. */
  const WALL = {
    '1/8': { '10': 1.24, '30': 1.45, '40': 1.73, '80': 2.41, 'STD': 1.73, 'XS': 2.41, '10S': 1.24, '40S': 1.73, '80S': 2.41 },
    '1/4': { '10': 1.65, '30': 1.85, '40': 2.24, '80': 3.02, 'STD': 2.24, 'XS': 3.02, '10S': 1.65, '40S': 2.24, '80S': 3.02 },
    '3/8': { '10': 1.65, '30': 1.85, '40': 2.31, '80': 3.2, 'STD': 2.31, 'XS': 3.2, '10S': 1.65, '40S': 2.31, '80S': 3.2 },
    '1/2': { '10': 2.11, '30': 2.41, '40': 2.77, '80': 3.73, '160': 4.78, 'STD': 2.77, 'XS': 3.73, 'XXS': 7.47, '5S': 1.65, '10S': 2.11, '40S': 2.77, '80S': 3.73 },
    '3/4': { '10': 2.11, '30': 2.41, '40': 2.87, '80': 3.91, '160': 5.56, 'STD': 2.87, 'XS': 3.91, 'XXS': 7.82, '5S': 1.65, '10S': 2.11, '40S': 2.87, '80S': 3.91 },
    '1': { '10': 2.77, '30': 2.9, '40': 3.38, '80': 4.55, '160': 6.35, 'STD': 3.38, 'XS': 4.55, 'XXS': 9.09, '5S': 1.65, '10S': 2.77, '40S': 3.38, '80S': 4.55 },
    '1-1/4': { '10': 2.77, '30': 2.97, '40': 3.56, '80': 4.85, '160': 6.35, 'STD': 3.56, 'XS': 4.85, 'XXS': 9.7, '5S': 1.65, '10S': 2.77, '40S': 3.56, '80S': 4.85 },
    '1-1/2': { '10': 2.77, '30': 3.18, '40': 3.68, '80': 5.08, '160': 7.14, 'STD': 3.68, 'XS': 5.08, 'XXS': 10.15, '5S': 1.65, '10S': 2.77, '40S': 3.68, '80S': 5.08 },
    '2': { '10': 2.77, '30': 3.18, '40': 3.91, '80': 5.54, '160': 8.74, 'STD': 3.91, 'XS': 5.54, 'XXS': 11.07, '5S': 1.65, '10S': 2.77, '40S': 3.91, '80S': 5.54 },
    '2-1/2': { '10': 3.05, '30': 4.78, '40': 5.16, '80': 7.01, '160': 9.53, 'STD': 5.16, 'XS': 7.01, 'XXS': 14.02, '5S': 2.11, '10S': 3.05, '40S': 5.16, '80S': 7.01 },
    '3': { '10': 3.05, '30': 4.78, '40': 5.49, '80': 7.62, '160': 11.13, 'STD': 5.49, 'XS': 7.62, 'XXS': 15.24, '5S': 2.11, '10S': 3.05, '40S': 5.49, '80S': 7.62 },
    '3-1/2': { '10': 3.05, '30': 4.78, '40': 5.74, '80': 8.08, 'STD': 5.74, 'XS': 8.08, '5S': 2.11, '10S': 3.05, '40S': 5.74, '80S': 8.08 },
    '4': { '10': 3.05, '30': 4.78, '40': 6.02, '80': 8.56, '120': 11.13, '160': 13.49, 'STD': 6.02, 'XS': 8.56, 'XXS': 17.12, '5S': 2.11, '10S': 3.05, '40S': 6.02, '80S': 8.56 },
    '5': { '10': 3.4, '40': 6.55, '80': 9.53, '120': 12.7, '160': 15.88, 'STD': 6.55, 'XS': 9.53, 'XXS': 19.05, '5S': 2.77, '10S': 3.4, '40S': 6.55, '80S': 9.53 },
    '6': { '10': 3.4, '40': 7.11, '80': 10.97, '120': 14.27, '160': 18.26, 'STD': 7.11, 'XS': 10.97, 'XXS': 21.95, '5S': 2.77, '10S': 3.4, '40S': 7.11, '80S': 10.97 },
    '8': { '10': 3.76, '20': 6.35, '30': 7.04, '40': 8.18, '60': 10.31, '80': 12.7, '100': 15.09, '120': 18.26, '140': 20.62, '160': 23.01, 'STD': 8.18, 'XS': 12.7, 'XXS': 22.23, '5S': 2.77, '10S': 3.76, '40S': 8.18, '80S': 12.7 },
    '10': { '10': 4.19, '20': 6.35, '30': 7.8, '40': 9.27, '60': 12.7, '80': 15.09, '100': 18.26, '120': 21.44, '140': 25.4, '160': 28.58, 'STD': 9.27, 'XS': 12.7, 'XXS': 25.4, '5S': 3.4, '10S': 4.19, '40S': 9.27, '80S': 12.7 },
    '12': { '10': 4.57, '20': 6.35, '30': 8.38, '40': 10.31, '60': 14.27, '80': 17.48, '100': 21.44, '120': 25.4, '140': 28.58, '160': 33.32, 'STD': 9.53, 'XS': 12.7, 'XXS': 25.4, '5S': 3.96, '10S': 4.57, '40S': 9.53, '80S': 12.7 },
    '14': { '10': 6.35, '20': 7.92, '30': 9.53, '40': 11.13, '60': 15.09, '80': 19.05, '100': 23.83, '120': 27.79, '140': 31.75, '160': 35.71, 'STD': 9.53, 'XS': 12.7, '5S': 3.96, '10S': 4.78, '40S': 9.53, '80S': 12.7 },
    '16': { '10': 6.35, '20': 7.92, '30': 9.53, '40': 12.7, '60': 16.66, '80': 21.44, '100': 26.19, '120': 30.96, '140': 36.53, '160': 40.49, 'STD': 9.53, 'XS': 12.7, '5S': 4.19, '10S': 4.78, '40S': 9.53, '80S': 12.7 },
    '18': { '10': 6.35, '20': 7.92, '30': 11.13, '40': 14.27, '60': 19.05, '80': 23.83, '100': 29.36, '120': 34.93, '140': 39.67, '160': 45.24, 'STD': 9.53, 'XS': 12.7, '5S': 4.19, '10S': 4.78, '40S': 9.53, '80S': 12.7 },
    '20': { '10': 6.35, '20': 9.53, '30': 12.7, '40': 15.09, '60': 20.62, '80': 26.19, '100': 32.54, '120': 38.1, '140': 44.45, '160': 50.01, 'STD': 9.53, 'XS': 12.7, '5S': 4.78, '10S': 5.54, '40S': 9.53, '80S': 12.7 },
    '22': { '10': 6.35, '20': 9.53, '30': 12.7, '60': 22.23, '80': 28.58, '100': 34.93, '120': 41.28, '140': 47.63, '160': 53.98, 'STD': 9.53, 'XS': 12.7, '5S': 4.78, '10S': 5.54 },
    '24': { '10': 6.35, '20': 9.53, '30': 14.27, '40': 17.48, '60': 24.61, '80': 30.96, '100': 38.89, '120': 46.02, '140': 52.37, '160': 59.54, 'STD': 9.53, 'XS': 12.7, '5S': 5.54, '10S': 6.35, '40S': 9.53, '80S': 12.7 },
    '26': { '10': 7.92, '20': 12.7, 'STD': 9.53, 'XS': 12.7 },
    '28': { '10': 7.92, '20': 12.7, '30': 15.88, 'STD': 9.53, 'XS': 12.7 },
    '30': { '10': 7.92, '20': 12.7, '30': 15.88, 'STD': 9.53, 'XS': 12.7, '5S': 6.35, '10S': 7.92 },
    '32': { '10': 7.92, '20': 12.7, '30': 15.88, '40': 17.48, 'STD': 9.53, 'XS': 12.7 },
    '34': { '10': 7.92, '20': 12.7, '30': 15.88, '40': 17.48, 'STD': 9.53, 'XS': 12.7 },
    '36': { '10': 7.92, '20': 12.7, '30': 15.88, '40': 19.05, 'STD': 9.53, 'XS': 12.7 },
    '38': { 'STD': 9.53, 'XS': 12.7 },
    '40': { 'STD': 9.53, 'XS': 12.7 },
    '42': { 'STD': 9.53, 'XS': 12.7 },
    '44': { 'STD': 9.53, 'XS': 12.7 },
    '46': { 'STD': 9.53, 'XS': 12.7 },
    '48': { 'STD': 9.53, 'XS': 12.7 }
  };
  const CS_NAMES = ['STD', 'XS', 'XXS', '10', '20', '30', '40', '60', '80', '100', '120', '140', '160'];
  const SS_NAMES = ['5S', '10S', '40S', '80S'];
  const SCHED_ORDER = ['5S', '10S', '40S', '80S', '10', '20', '30', 'STD', '40', '60', 'XS', '80',
                       '100', '120', '140', '160', 'XXS'];
  const FAMILIES = {
    cs: 'ASME B36.10M (thép carbon)',
    ss: 'ASME B36.19M, dày hơn thì B36.10M (thép không gỉ)'
  };

  const wallOf = (nps, name) => (WALL[nps] || {})[name];

  /* Các chiều dày của một cỡ ống, xếp từ MỎNG đến DÀY, gộp các tên cùng chiều dày.
     Thép carbon không có 5S…80S; thép không gỉ dùng B36.19M và các chiều dày khác
     của B36.10M (B36.19M cho phép). */
  function walls(nps, fam) {
    const names = fam === 'ss' ? SS_NAMES.concat(CS_NAMES) : CS_NAMES;
    const by = new Map();
    for (const n of names) {
      const t = wallOf(nps, n);
      if (t === undefined) continue;
      if (!by.has(t)) by.set(t, []);
      by.get(t).push(n);
    }
    return Array.from(by, ([t, list]) => {
      const s = list.filter(n => SS_NAMES.indexOf(n) >= 0);
      return { t: t, names: list, label: (s.length ? s : list).join('/') };
    }).sort((a, b) => a.t - b.t);
  }

  /* Dung sai chế tạo (phần mỏng đi cho phép).
     pct: T′ = T_nom·(1 − tol);  mm: T′ = T_nom − tol
     api_s / api_w: API 5L (bản 44 trở đi) Bảng 11 — xem js/calc.js */
  const TOLERANCES = [
    { id: 'pct125', type: 'pct', v: 12.5,
      label: '12,5 % — A106, A53, A312, A333, A335 (đúc / hàn)' },
    { id: 'api_s', type: 'api_s', v: 0, label: 'API 5L Bảng 11 — ống đúc' },
    { id: 'api_w', type: 'api_w', v: 0, label: 'API 5L Bảng 11 — ống hàn' },
    { id: 'mm03', type: 'mm', v: 0.3,
      label: '0,3 mm — ống hàn từ thép tấm (A358, A671, A672, A691)' },
    { id: 'zero', type: 'pct', v: 0,
      label: '0 — không trừ (B31.8, hoặc đặt ống theo T_min)' },
    { id: 'pct', type: 'pct', v: null, label: 'Tự nhập theo %' },
    { id: 'mm', type: 'mm', v: null, label: 'Tự nhập theo mm' }
  ];

  /* Kiểu đầu nối → phần chiều dày mất đi do ren / rãnh, cộng vào c.
     Ren NPT: h = 0,8·p theo ASME B1.20.1 (14 / 11,5 / 8 ren/inch).
     Rãnh gia công không ghi dung sai: cộng thêm 0,5 mm (B31.3 §304.1.1) hoặc
     0,40 mm (B31.1 §102.4.2). B31.8 không quy định, lấy 0,5 mm. */
  const ENDS = [
    { id: 'weld', label: 'Hàn (BW / SW) — không mất chiều dày' },
    { id: 'npt', label: 'Ren NPT (ASME B1.20.1)' },
    { id: 'npt_d', label: 'Ren NPT, B31.3 Category D (không xét Bảng 314.2.1)' },
    { id: 'groove', label: 'Rãnh / tiện — nhập chiều sâu, tự cộng dung sai gia công' }
  ];
  const isThread = endId => endId === 'npt' || endId === 'npt_d';
  function threadTPI(nps) {
    if (nps === '1/8') return 27;
    if (nps === '1/4' || nps === '3/8') return 18;
    if (nps === '1/2' || nps === '3/4') return 14;
    if (['1', '1-1/4', '1-1/2', '2'].indexOf(nps) >= 0) return 11.5;
    return 8;
  }
  const threadDepth = nps => 0.8 * 25.4 / threadTPI(nps);
  const GROOVE_TOL = { b31_3: 0.5, b31_1: 0.4, b31_8: 0.5 };
  function endDepth(endId, nps, groove, codeKey) {
    if (isThread(endId)) return threadDepth(nps);
    if (endId === 'groove') return groove + GROOVE_TOL[codeKey];
    return 0;
  }
  const npsIndex = nps => NPS_LIST.indexOf(nps);
  const upTo = (nps, max) => npsIndex(nps) <= npsIndex(max);

  /* Chiều dày tối thiểu do chính tiêu chuẩn quy định cho ống ren / xẻ rãnh */
  function codeMin(codeKey, endId, nps, fam) {
    if (endId === 'weld') return null;
    if (codeKey === 'b31_8') {
      const t = wallOf(nps, 'STD');
      return t ? { t: t, name: 'STD tối thiểu (ống ren / rãnh)', basis: 'ASME B31.8 §841.1.5 (a)' } : null;
    }
    if (codeKey === 'b31_3' && endId === 'npt' && upTo(nps, '6')) {
      // Bảng 314.2.1, Normal Fluid Service
      const sch = fam === 'ss' ? '40S' : (upTo(nps, '1-1/2') ? '80' : '40');
      const t = wallOf(nps, sch);
      return t ? { t: t, name: 'Sch ' + sch + ' tối thiểu (ống ren)', basis: 'ASME B31.3 Bảng 314.2.1' } : null;
    }
    return null;
  }

  /* Hệ số E theo kiểu mối hàn dọc — MỖI BỘ TIÊU CHUẨN MỘT BẢNG.
     welded: ống có mối hàn dọc/xoắn, khi đó W mới có ý nghĩa. */
  const JOINTS = {
    b31_3: [
      { id: 'smls', E: 1.00, welded: false, label: 'Ống đúc (SMLS) — E = 1,00',
        spec: 'API 5L; A53 loại S; A106; A333; A335; A179, A312, A334, A369, A376, A524, A790' },
      { id: 'erw', E: 0.85, welded: true, label: 'Hàn điện trở (ERW) — E = 0,85',
        spec: 'API 5L; A53 loại E; A135; A333; A587' },
      { id: 'efw1', E: 0.80, welded: true, label: 'EFW một phía, không RT — E = 0,80',
        spec: 'A134; A139; A249, A269, A312, A409, A790; A813/A814 (SW)' },
      { id: 'efw2', E: 0.85, welded: true, label: 'EFW hai phía, không RT — E = 0,85',
        spec: 'A671/A672/A691 lớp 13, 23, 33, 43, 53; A312; A358 lớp 2; A409; A790; A813/A814 (DW); A928 lớp 2; A381' },
      { id: 'efw_spot', E: 0.90, welded: true, label: 'EFW, RT điểm — E = 0,90',
        spec: 'A358 lớp 5; A928 lớp 5; A381' },
      { id: 'efw_full', E: 1.00, welded: true, label: 'EFW, RT 100 % — E = 1,00',
        spec: 'A671/A672/A691 lớp 12, 22, 32, 42, 52; A381; API 5L; A312; A358 lớp 1, 3, 4; A790; A928 lớp 1, 3, 4' },
      { id: 'saw5l', E: 0.95, welded: true, label: 'API 5L EFW hai phía (SAW), thẳng / xoắn — E = 0,95',
        spec: 'API 5L' },
      { id: 'fbw', E: 0.60, welded: true, label: 'Hàn lò (furnace butt) — E = 0,60',
        spec: 'API 5L; A53 loại F' },
      { id: 'custom', E: null, welded: true, label: 'Tự nhập E', spec: '' }
    ],
    b31_1: [
      { id: 'smls', E: 1.00, welded: false, label: 'Ống đúc (SMLS) — E = 1,00',
        spec: 'API 5L; A53 loại S; A106; A333; A312' },
      { id: 'erw', E: 0.85, welded: true, label: 'Hàn điện trở (ERW) — E = 0,85',
        spec: 'API 5L; A53 loại E; A135; A333; A587' },
      { id: 'incl', E: 1.00, welded: true, label: 'Ống hàn, S đã gồm E (trị SE Phụ lục A) — E = 1,00',
        spec: 'mọi ống hàn khi S lấy thẳng từ cột trị S×E' },
      { id: 'efw1', E: 0.80, welded: true, label: 'EFW một phía, có que hàn — E = 0,80',
        spec: '' },
      { id: 'efw1n', E: 0.85, welded: true, label: 'EFW một phía, không que hàn — E = 0,85',
        spec: '' },
      { id: 'efw2', E: 0.90, welded: true, label: 'EFW hai phía — E = 0,90',
        spec: 'A671/A672 …' },
      { id: 'saw5l', E: 0.90, welded: true, label: 'API 5L hàn SAW / GMAW — E = 0,90',
        spec: 'API 5L' },
      { id: 'efw_full', E: 1.00, welded: true, label: 'EFW / SAW, RT hoặc UT 100 % — E = 1,00',
        spec: '' },
      { id: 'fbw', E: 0.60, welded: true, label: 'Hàn lò (furnace butt) — E = 0,60',
        spec: 'API 5L; A53 loại F' },
      { id: 'custom', E: null, welded: true, label: 'Tự nhập E', spec: '' }
    ],
    b31_8: [
      { id: 'smls', E: 1.00, welded: false, label: 'Ống đúc (SMLS) — E = 1,00',
        spec: 'API 5L; A53 loại S; A106; A333' },
      { id: 'erw', E: 1.00, welded: true, label: 'Hàn điện trở (ERW) — E = 1,00',
        spec: 'API 5L; A53 loại E; A135; A333; A984' },
      { id: 'saw5l', E: 1.00, welded: true, label: 'Hàn hồ quang chìm (SAW), laser — E = 1,00',
        spec: 'API 5L; A381; A1005; A1006 (laser); A671/A672/A691 lớp 12, 22, 32, 42, 52' },
      { id: 'efw1', E: 0.80, welded: true, label: 'Hàn hồ quang (EFW) — E = 0,80',
        spec: 'A134; A139; A671/A672/A691 lớp 13, 23, 33, 43, 53' },
      { id: 'fbw', E: 0.60, welded: true, label: 'Hàn lò (furnace butt) — E = 0,60',
        spec: 'API 5L; A53 loại F' },
      { id: 'custom', E: null, welded: true, label: 'Tự nhập E', spec: '' }
    ]
  };
  const E_REF = {
    b31_3: 'B31.3 Bảng 302.3.4 / A-1B', b31_1: 'B31.1 Bảng 102.4.3-1',
    b31_8: 'B31.8 Bảng 841.1.7-1'
  };

  /* Bộ tiêu chuẩn tính chiều dày. uses: hệ số nào có mặt trong phương trình */
  const CODES = {
    'ASME B31.3 — Process Piping': {
      key: 'b31_3', uses: ['S', 'E', 'W', 'Y'],
      eq: 't = P·D / [2·(S·E·W + P·Y)] ;  tₘ = t + c',
      ref: '§304.1.2 (a), pt (3a); §304.1.1 (a)',
      note: 'S: ứng suất cho phép Bảng A-1.',
      sLabel: 'S — ứng suất cho phép [MPa]',
      sRef: 'ASME B31.3 Bảng A-1'
    },
    'ASME B31.1 — Power Piping': {
      key: 'b31_1', uses: ['S', 'E', 'W', 'Y'],
      eq: 'tₘ = P·D / [2·(S·E·W + P·y)] + A',
      ref: '§104.1.2 (a), pt (7); §102.4',
      note: 'Phụ lục A ghi trị S×E, không phải S. Trị này thấp hơn B31.3 với nhiều mác ' +
            'thép, không dùng chung.',
      sLabel: 'S — ứng suất cho phép [MPa]',
      sRef: 'ASME B31.1 Phụ lục A'
    },
    'ASME B31.8 — Gas Transmission': {
      key: 'b31_8', uses: ['S', 'F', 'E', 'Tf'],
      eq: 't = P·D / (2·S·F·E·T) ;  tₘ = t + c',
      ref: '§841.1.1',
      note: 'S = SMYS. t là chiều dày danh nghĩa: dung sai chế tạo đã tính trong F ' +
            'nên mặc định không trừ thêm.',
      sLabel: 'S — SMYS [MPa]',
      sRef: 'ASME B31.8 Phụ lục D / API 5L'
    }
  };

  /* Hệ số thiết kế F — ASME B31.8 Bảng 841.1.6-2 (dòng đầu là Bảng 841.1.6-1) */
  const F_CLASSES = ['Class 1, Division 1', 'Class 1, Division 2', 'Class 2', 'Class 3', 'Class 4'];
  const F_TABLE = [
    { id: 'f0', label: 'Đường ống, ống chính và ống dịch vụ (hệ số cơ bản)',
      F: [0.80, 0.72, 0.60, 0.50, 0.40] },
    { id: 'f1', label: 'Giao cắt đường bộ/đường sắt KHÔNG có ống lồng – (a) đường tư nhân',
      F: [0.80, 0.72, 0.60, 0.50, 0.40] },
    { id: 'f2', label: 'Giao cắt KHÔNG ống lồng – (b) đường công cộng chưa cải tạo',
      F: [0.60, 0.60, 0.60, 0.50, 0.40] },
    { id: 'f3', label: 'Giao cắt KHÔNG ống lồng – (c) đường bộ, quốc lộ, đường phố mặt cứng và đường sắt',
      F: [0.60, 0.60, 0.50, 0.50, 0.40] },
    { id: 'f4', label: 'Giao cắt đường bộ/đường sắt CÓ ống lồng – (a) đường tư nhân',
      F: [0.80, 0.72, 0.60, 0.50, 0.40] },
    { id: 'f5', label: 'Giao cắt CÓ ống lồng – (b) đường công cộng chưa cải tạo',
      F: [0.72, 0.72, 0.60, 0.50, 0.40] },
    { id: 'f6', label: 'Giao cắt CÓ ống lồng – (c) đường bộ, quốc lộ, đường phố mặt cứng và đường sắt',
      F: [0.72, 0.72, 0.60, 0.50, 0.40] },
    { id: 'f7', label: 'Tuyến ống đi song song/lấn đường bộ, đường sắt – (a) đường tư nhân',
      F: [0.80, 0.72, 0.60, 0.50, 0.40] },
    { id: 'f8', label: 'Đi song song/lấn – (b) đường công cộng chưa cải tạo',
      F: [0.80, 0.72, 0.60, 0.50, 0.40] },
    { id: 'f9', label: 'Đi song song/lấn – (c) đường bộ, quốc lộ, đường phố mặt cứng và đường sắt',
      F: [0.60, 0.60, 0.60, 0.50, 0.40] },
    { id: 'f10', label: 'Cụm lắp ghép chế tạo sẵn',
      F: [0.60, 0.60, 0.60, 0.50, 0.40] },
    { id: 'f11', label: 'Đường ống trên cầu',
      F: [0.60, 0.60, 0.60, 0.50, 0.40] },
    { id: 'f12', label: 'Trạm điều áp, điều khiển lưu lượng và đo đếm',
      F: [0.60, 0.60, 0.60, 0.50, 0.40] },
    { id: 'f13', label: 'Đường ống trạm nén khí',
      F: [0.50, 0.50, 0.50, 0.50, 0.40] },
    { id: 'f14', label: 'Thiết bị tách lỏng làm từ ống và phụ kiện, không hàn bên trong — B31.8 bản mới',
      F: [0.50, 0.50, 0.50, 0.50, 0.40] },
    { id: 'f14b', label: 'Thiết bị tách lỏng … — B31.8 bản 2014 trở về trước, 49 CFR 192.165',
      F: [0.40, 0.40, 0.40, 0.40, 0.40] },
    { id: 'f15', label: 'Gần nơi tập trung đông người trong Location Class 1 và 2',
      F: [0.50, 0.50, 0.50, 0.50, 0.40] }
  ];

  root.PTW = root.PTW || {};
  root.PTW.data = {
    DISCLAIMER, OD, DN, WALL, SCHED_ORDER, SS_NAMES, NPS_LIST, FAMILIES, walls, wallOf,
    TOLERANCES, ENDS, GROOVE_TOL, isThread, threadDepth, endDepth, codeMin, upTo,
    JOINTS, E_REF, CODES, F_CLASSES, F_TABLE
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
