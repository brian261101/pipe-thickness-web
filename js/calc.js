/* Tính chiều dày thành ống — ASME B31.3 / B31.1 / B31.8.

   ── ASME B31.3 §304.1.2 ──────────────────────────────────────────────────
     t  = P·D / [2·(S·E·W + P·Y)]                        pt (3a), khi t < D/6
     tm = t + c                                          §304.1.1 (a)
     Khi t ≥ D/6:  Y = (d + 2c)/(D + d + 2c), với d = D − 2·(t + c) là đường
     kính trong của ống MỚI, nên d + 2c = D − 2t. Thay vào (3a) ra nghiệm đóng
     (chính là công thức Lamé):
         t = (D/2)·[1 − √((SEW − P)/(SEW + P))]
     Khi t ≥ D/6 hoặc P/(S·E) > 0,385 phải xét riêng — §304.1.2 (b).

   ── ASME B31.1 §104.1.2 ──────────────────────────────────────────────────
     tm = P·D / [2·(S·E·W + P·y)] + A
     Khi D/tm < 6:  y = d/(d + D), d = D − 2·tm

   ── ASME B31.8 §841.1.1 ──────────────────────────────────────────────────
     t = P·D / (2·S·F·E·T)      S = SMYS; t là chiều dày danh nghĩa

   ── Dung sai chế tạo và áp suất lớn nhất cho phép (MAWP) ─────────────────
     T′ = T_nom·(1 − tol)  hoặc  T_nom − tol_mm ;   Đạt khi T′ ≥ tm
     API 5L Bảng 11 (bản 44 trở đi), phần âm:
       ống đúc:  T ≤ 4: 0,5 · 4–25: 0,125T · ≥ 25: max(3,0; 0,1T)  [mm]
       ống hàn:  T ≤ 5: 0,5 · 5–15: 0,1T · ≥ 15: 1,5               [mm]
     MAWP: đảo chính phương trình trên với chiều dày còn lại a = T′ − c
*/
(function (root) {
  'use strict';
  const EPS = 1e-9;

  const isApi = o => o.tolType === 'api_s' || o.tolType === 'api_w';

  /* ---------------- kiểm tra số liệu vào ---------------- */
  function validate(code, o) {
    const bad = [];
    const need = (ok, msg) => { if (!ok) bad.push(msg); };
    need(o.P > 0, 'Áp suất thiết kế P phải lớn hơn 0.');
    need(o.D > 0, 'Đường kính ngoài D phải lớn hơn 0.');
    need(o.S > 0, code === 'b31_8'
      ? 'Chưa có S = SMYS của vật liệu.'
      : 'Chưa có ứng suất cho phép S của vật liệu.');
    need(o.E > 0 && o.E <= 1, 'E phải nằm trong khoảng 0 < E ≤ 1.');
    need(o.c >= 0, 'Chiều dày cộng thêm c không được âm hoặc để trống.');
    if (isApi(o)) {
      // dung sai theo bảng, không có số nhập
    } else if (o.tolType === 'mm') {
      need(o.tol >= 0, 'Dung sai chế tạo [mm] không được âm hoặc để trống.');
    } else {
      need(o.tol >= 0 && o.tol < 0.5, 'Dung sai chế tạo phải từ 0 đến dưới 50 %.');
    }
    if (code === 'b31_8') {
      need(o.F > 0 && o.F <= 0.8, 'F phải nằm trong khoảng 0 < F ≤ 0,80.');
      need(o.Tf > 0 && o.Tf <= 1, 'T phải nằm trong khoảng 0 < T ≤ 1.');
    } else {
      need(o.W > 0 && o.W <= 1, 'W phải nằm trong khoảng 0 < W ≤ 1.');
      need(o.Y >= 0 && o.Y <= 0.7, 'Y phải nằm trong khoảng 0 ≤ Y ≤ 0,7.');
    }
    if (bad.length) throw new Error(bad.join('\n'));
  }

  /* ---------------- dung sai ---------------- */
  function underTol(o, T) {
    if (o.tolType === 'mm') return o.tol;
    if (o.tolType === 'api_s') return T <= 4 ? 0.5 : (T < 25 ? 0.125 * T : Math.max(3, 0.1 * T));
    if (o.tolType === 'api_w') return T <= 5 ? 0.5 : (T < 15 ? 0.1 * T : 1.5);
    return T * o.tol;
  }
  const afterTol = (o, Tnom) => Tnom - underTol(o, Tnom);
  /* Chiều dày danh nghĩa nhỏ nhất để afterTol ≥ tm */
  function orderFor(o, tm) {
    if (o.tolType === 'mm') return tm + o.tol;
    if (o.tolType === 'api_s') {
      if (tm <= 3.5) return tm + 0.5;
      if (tm < 21.875) return tm / 0.875;
      return Math.max(25, tm <= 27 ? tm + 3 : tm / 0.9);
    }
    if (o.tolType === 'api_w') {
      return tm <= 4.5 ? tm + 0.5 : (tm < 13.5 ? tm / 0.9 : tm + 1.5);
    }
    return tm / (1 - o.tol);
  }

  function finish(out, o, pmax) {
    out.tOrder = orderFor(o, out.tm);
    if (o.Tnom > 0) {
      const Tp = afterTol(o, o.Tnom);
      const avail = Tp - o.c;
      out.Tnom = o.Tnom;
      out.Tprime = Tp;
      out.margin = Tp - out.tm;
      out.pass = Tp >= out.tm - EPS;
      out.ratio = out.tm > 0 ? Tp / out.tm : Infinity;
      out.Pmax = avail > 0 ? pmax(avail, Tp) : 0;
    }
    return out;
  }

  /* ---------------- B31.3 ---------------- */
  function b31_3(o) {
    validate('b31_3', o);
    const { P, D } = o;
    const SEW = o.S * o.E * o.W;
    const warnings = [];
    let Y = o.Y;
    let t = P * D / (2 * (SEW + P * Y));
    const thick = t >= D / 6 - EPS;

    if (thick) {
      if (P >= SEW) {
        throw new Error('P ≥ S·E·W: không chiều dày nào chịu được áp suất này theo ' +
          'công thức thành dày.');
      }
      t = D / 2 * (1 - Math.sqrt((SEW - P) / (SEW + P)));
      Y = (D - 2 * t) / (2 * (D - t));          // = (d+2c)/(D+d+2c)
      warnings.push({ lv: 'bad',
        text: 't ≥ D/6 — Y trong bảng không còn áp dụng. Công cụ dùng ' +
              'Y = (d+2c)/(D+d+2c); vẫn phải xét riêng lý thuyết phá huỷ, mỏi và ' +
              'ứng suất nhiệt.',
        basis: 'ASME B31.3 §304.1.2 (b), Bảng 304.1.1' });
    }
    if (P / (o.S * o.E) > 0.385) {
      warnings.push({ lv: 'bad',
        text: 'P/(S·E) = ' + (P / (o.S * o.E)).toFixed(3) + ' > 0,385 — phải xét riêng, ' +
              'không chỉ dùng công thức này.',
        basis: 'ASME B31.3 §304.1.2 (b)' });
    }
    const out = { t, tm: t + o.c, Y, thick, warnings, code: 'ASME B31.3' };
    return finish(out, o, a => {
      const Ya = a >= D / 6 - EPS ? (D - 2 * a) / (2 * (D - a)) : o.Y;
      return 2 * SEW * a / (D - 2 * Ya * a);
    });
  }

  /* ---------------- B31.1 ---------------- */
  function b31_1(o) {
    validate('b31_1', o);
    const { P, D } = o;
    const SEW = o.S * o.E * o.W;
    const warnings = [];
    const yFor = tm => {
      if (D / tm >= 6) return o.Y;
      const d = Math.max(D - 2 * tm, 0);
      return Math.min(o.Y, d / (d + D));
    };
    let y = o.Y;
    let tm = P * D / (2 * (SEW + P * y)) + o.c;
    const thick = D / tm < 6;
    if (thick) {
      for (let i = 0; i < 500; i++) {
        y = yFor(tm);
        const next = P * D / (2 * (SEW + P * y)) + o.c;
        const done = Math.abs(next - tm) < 1e-12;
        tm = next;
        if (done) break;
      }
      if (tm >= D / 2) {
        throw new Error('Chiều dày yêu cầu vượt bán kính ống — áp suất quá lớn so với S·E·W.');
      }
      y = yFor(tm);
      warnings.push({ lv: 'warn',
        text: 'D/tₘ < 6 — dùng y = d/(d + D) thay cho y đã nhập.',
        basis: 'ASME B31.1 Bảng 104.1.2-1, ghi chú (b)' });
    }
    const out = { t: tm - o.c, tm, Y: y, thick, warnings, code: 'ASME B31.1' };
    return finish(out, o, (a, Tp) => 2 * SEW * a / (D - 2 * yFor(Tp) * a));
  }

  /* ---------------- B31.8 ---------------- */
  function b31_8(o) {
    validate('b31_8', o);
    const { P, D } = o;
    const k = 2 * o.S * o.F * o.E * o.Tf;
    const warnings = [];
    if (isApi(o) || o.tol > 0) {
      warnings.push({ lv: 'info',
        text: 'Đang trừ thêm dung sai chế tạo. t của B31.8 là chiều dày danh nghĩa, dung ' +
              'sai đã nằm trong F — trừ thêm là thiên về an toàn.',
        basis: 'ASME B31.8 §841.1' });
    }
    const t = P * D / k;
    const out = { t, tm: t + o.c, Y: null, thick: false, warnings, code: 'ASME B31.8' };
    return finish(out, o, a => k * a / D);
  }

  const ENGINES = { b31_3, b31_1, b31_8 };

  function compute(codeKey, o) {
    const fn = ENGINES[codeKey];
    if (!fn) throw new Error('Không biết bộ tiêu chuẩn: ' + codeKey);
    return fn(o);
  }

  root.PTW = root.PTW || {};
  root.PTW.calc = { compute, b31_3, b31_1, b31_8, underTol, orderFor, isApi };
})(typeof globalThis !== 'undefined' ? globalThis : this);
