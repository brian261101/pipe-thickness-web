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

  /* Đường kính ngoài [mm] — chung cho B36.10M và B36.19M */
  const OD = {
    '1/2': 21.3, '3/4': 26.7, '1': 33.4, '1-1/4': 42.2, '1-1/2': 48.3,
    '2': 60.3, '2-1/2': 73.0, '3': 88.9, '3-1/2': 101.6, '4': 114.3,
    '5': 141.3, '6': 168.3, '8': 219.1, '10': 273.0, '12': 323.8,
    '14': 355.6, '16': 406.4, '18': 457.2, '20': 508.0, '24': 609.6
  };

  const DN = {
    '1/2': 15, '3/4': 20, '1': 25, '1-1/4': 32, '1-1/2': 40, '2': 50,
    '2-1/2': 65, '3': 80, '3-1/2': 90, '4': 100, '5': 125, '6': 150,
    '8': 200, '10': 250, '12': 300, '14': 350, '16': 400, '18': 450,
    '20': 500, '24': 600
  };

  /* Chiều dày thành [mm].
     Nhóm "S" theo B36.19M (thép không gỉ), còn lại theo B36.10M. */
  const WALL = {
    //         5S     10S    40S/STD/40        80S/XS/80      160     XXS
    '1/2':   { '5S': 1.65, '10S': 2.11, 'STD/40': 2.77,  'XS/80': 3.73,  '160': 4.78,  'XXS': 7.47 },
    '3/4':   { '5S': 1.65, '10S': 2.11, 'STD/40': 2.87,  'XS/80': 3.91,  '160': 5.56,  'XXS': 7.82 },
    '1':     { '5S': 1.65, '10S': 2.77, 'STD/40': 3.38,  'XS/80': 4.55,  '160': 6.35,  'XXS': 9.09 },
    '1-1/4': { '5S': 1.65, '10S': 2.77, 'STD/40': 3.56,  'XS/80': 4.85,  '160': 6.35,  'XXS': 9.70 },
    '1-1/2': { '5S': 1.65, '10S': 2.77, 'STD/40': 3.68,  'XS/80': 5.08,  '160': 7.14,  'XXS': 10.15 },
    '2':     { '5S': 1.65, '10S': 2.77, 'STD/40': 3.91,  'XS/80': 5.54,  '160': 8.74,  'XXS': 11.07 },
    '2-1/2': { '5S': 2.11, '10S': 3.05, 'STD/40': 5.16,  'XS/80': 7.01,  '160': 9.53,  'XXS': 14.02 },
    '3':     { '5S': 2.11, '10S': 3.05, 'STD/40': 5.49,  'XS/80': 7.62,  '160': 11.13, 'XXS': 15.24 },
    '3-1/2': { '5S': 2.11, '10S': 3.05, 'STD/40': 5.74,  'XS/80': 8.08 },
    '4':     { '5S': 2.11, '10S': 3.05, 'STD/40': 6.02,  'XS/80': 8.56,  '160': 13.49, 'XXS': 17.12 },
    '5':     { '5S': 2.77, '10S': 3.40, 'STD/40': 6.55,  'XS/80': 9.53,  '160': 15.88, 'XXS': 19.05 },
    '6':     { '5S': 2.77, '10S': 3.40, 'STD/40': 7.11,  'XS/80': 10.97, '160': 18.26, 'XXS': 21.95 },
    '8':     { '5S': 2.77, '10S': 3.76, 'STD/40': 8.18,  'XS/80': 12.70, '160': 23.01, 'XXS': 22.23 },
    '10':    { '5S': 3.40, '10S': 4.19, 'STD/40': 9.27,  'XS': 12.70, '80': 15.09, '160': 28.58, 'XXS': 25.40 },
    '12':    { '5S': 3.96, '10S': 4.57, 'STD': 9.53, '40': 10.31, 'XS': 12.70, '80': 17.48, '160': 33.32, 'XXS': 25.40 },
    '14':    { '10S': 4.78, 'STD': 9.53, '40': 11.13, 'XS': 12.70, '80': 19.05, '160': 35.71 },
    '16':    { '10S': 4.78, 'STD': 9.53, '40': 12.70, 'XS': 12.70, '80': 21.44, '160': 40.49 },
    '18':    { '10S': 4.78, 'STD': 9.53, '40': 14.27, 'XS': 12.70, '80': 23.83, '160': 45.24 },
    '20':    { '10S': 5.54, 'STD': 9.53, '40': 15.09, 'XS': 12.70, '80': 26.19, '160': 50.01 },
    '24':    { '10S': 6.35, 'STD': 9.53, '40': 17.48, 'XS': 12.70, '80': 30.96, '160': 59.54 }
  };

  /* Danh sách tên schedule (thứ tự hiển thị) */
  const SCHED_ORDER = ['5S', '10S', 'STD', 'STD/40', '40', 'XS', 'XS/80', '80',
                       '160', 'XXS'];

  /* Xếp theo CHIỀU DÀY, không theo tên: XXS mỏng hơn 160 ở NPS 8, và XS mỏng
     hơn Sch 40 từ NPS 18 trở lên, nên xếp theo tên sẽ chọn nhầm ống nặng hơn. */
  function schedulesFor(nps) {
    const av = WALL[nps] || {};
    return SCHED_ORDER.filter(s => av[s] !== undefined)
      .sort((a, b) => av[a] - av[b]);
  }
  function wallOf(nps, sched) {
    return (WALL[nps] || {})[sched];
  }
  /* Object.keys() tra ve cac key dang so nguyen TRUOC, theo thu tu so, roi moi
     den cac key chuoi. Voi bang nay no cho ra '1','2',...,'24','1/2','3/4',...
     — sai hoan toan thu tu kich co. Phai liet ke tuong minh. */
  const NPS_LIST = ['1/2', '3/4', '1', '1-1/4', '1-1/2', '2', '2-1/2', '3',
                    '3-1/2', '4', '5', '6', '8', '10', '12', '14', '16', '18',
                    '20', '24'];

  /* Dung sai chế tạo (phần mỏng đi cho phép).
     pct: T′ = T_nom·(1 − tol);  mm: T′ = T_nom − tol */
  const TOLERANCES = [
    { id: 'pct125', type: 'pct', v: 12.5,
      label: '12,5 % — A106, A53, A312, A333, A335 (đúc / hàn)' },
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
    { id: 'groove', label: 'Rãnh / tiện — nhập chiều sâu, tự cộng dung sai gia công' }
  ];
  function threadTPI(nps) {
    if (nps === '1/2' || nps === '3/4') return 14;
    if (['1', '1-1/4', '1-1/2', '2'].indexOf(nps) >= 0) return 11.5;
    return 8;
  }
  const threadDepth = nps => 0.8 * 25.4 / threadTPI(nps);
  const GROOVE_TOL = { b31_3: 0.5, b31_1: 0.4, b31_8: 0.5 };
  function endDepth(endId, nps, groove, codeKey) {
    if (endId === 'npt') return threadDepth(nps);
    if (endId === 'groove') return groove + GROOVE_TOL[codeKey];
    return 0;
  }
  /* B31.8 §841.1: ống ren hoặc xẻ rãnh không được mỏng hơn STD */
  function codeMin(codeKey, endId, nps) {
    if (codeKey !== 'b31_8' || endId === 'weld') return 0;
    return wallOf(nps, 'STD/40') || wallOf(nps, 'STD') || 0;
  }

  /* Hệ số E theo kiểu mối hàn dọc — MỖI BỘ TIÊU CHUẨN MỘT BẢNG.
     welded: ống có mối hàn dọc/xoắn, khi đó W mới có ý nghĩa. */
  const JOINTS = {
    b31_3: [
      { id: 'smls', E: 1.00, welded: false, label: 'Ống đúc (SMLS) — E = 1,00' },
      { id: 'erw', E: 0.85, welded: true, label: 'Hàn điện trở (ERW) — E = 0,85' },
      { id: 'efw1', E: 0.80, welded: true, label: 'EFW một phía, không RT — E = 0,80' },
      { id: 'efw2', E: 0.85, welded: true, label: 'EFW hai phía, không RT — E = 0,85' },
      { id: 'efw_spot', E: 0.90, welded: true, label: 'EFW, RT điểm — E = 0,90' },
      { id: 'efw_full', E: 1.00, welded: true, label: 'EFW, RT 100 % — E = 1,00' },
      { id: 'saw5l', E: 0.95, welded: true, label: 'API 5L EFW hai phía (SAW), thẳng / xoắn — E = 0,95' },
      { id: 'fbw', E: 0.60, welded: true, label: 'Hàn lò (furnace butt) — E = 0,60' },
      { id: 'custom', E: null, welded: true, label: 'Tự nhập E' }
    ],
    b31_1: [
      { id: 'smls', E: 1.00, welded: false, label: 'Ống đúc (SMLS) — E = 1,00' },
      { id: 'erw', E: 0.85, welded: true, label: 'Hàn điện trở (ERW) — E = 0,85' },
      { id: 'incl', E: 1.00, welded: true, label: 'Ống hàn, S đã gồm E (trị SE Phụ lục A) — E = 1,00' },
      { id: 'efw1', E: 0.80, welded: true, label: 'EFW một phía, có que hàn — E = 0,80' },
      { id: 'efw1n', E: 0.85, welded: true, label: 'EFW một phía, không que hàn — E = 0,85' },
      { id: 'efw2', E: 0.90, welded: true, label: 'EFW hai phía — E = 0,90' },
      { id: 'saw5l', E: 0.90, welded: true, label: 'API 5L hàn SAW — E = 0,90' },
      { id: 'efw_full', E: 1.00, welded: true, label: 'EFW / SAW, RT hoặc UT 100 % — E = 1,00' },
      { id: 'fbw', E: 0.60, welded: true, label: 'Hàn lò (furnace butt) — E = 0,60' },
      { id: 'custom', E: null, welded: true, label: 'Tự nhập E' }
    ],
    b31_8: [
      { id: 'smls', E: 1.00, welded: false, label: 'Ống đúc (SMLS) — E = 1,00' },
      { id: 'erw', E: 1.00, welded: true, label: 'Hàn điện trở (ERW), A53 / API 5L — E = 1,00' },
      { id: 'saw5l', E: 1.00, welded: true, label: 'API 5L SAW; A381; A671 / A672 lớp x2 — E = 1,00' },
      { id: 'efw1', E: 0.80, welded: true, label: 'A134, A139; A671 / A672 lớp x3 — E = 0,80' },
      { id: 'fbw', E: 0.60, welded: true, label: 'Hàn lò (furnace butt) — E = 0,60' },
      { id: 'custom', E: null, welded: true, label: 'Tự nhập E' }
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

  /* Hệ số thiết kế F — ASME B31.8 Bảng 841.1.6-1; hai dòng cuối là ngoại lệ ở
     Bảng 841.1.6-2 (giao cắt, cầu, cụm chế tạo sẵn… cũng có F riêng). */
  const B31_8_F = {
    'Class 1, Division 1 — F = 0,80': 0.80,
    'Class 1, Division 2 — F = 0,72': 0.72,
    'Class 2 — F = 0,60': 0.60,
    'Class 3 — F = 0,50': 0.50,
    'Class 4 — F = 0,40': 0.40,
    'Trạm đo / điều áp, Class 1–2 — F = 0,60': 0.60,
    'Trạm nén, hoặc gần nơi đông người (Class 1–3) — F = 0,50': 0.50
  };

  root.PTW = root.PTW || {};
  root.PTW.data = {
    DISCLAIMER, OD, DN, WALL, SCHED_ORDER, NPS_LIST, schedulesFor, wallOf,
    TOLERANCES, ENDS, GROOVE_TOL, threadDepth, endDepth, codeMin, JOINTS, E_REF, CODES, B31_8_F
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
