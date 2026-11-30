/* Tự kiểm chứng: so với kết quả tính tay và kiểm tra tính nhất quán công thức.

   Bài toán mẫu B31.3: P = 1,0 MPa · S = 138 MPa · E = W = 1,0 · Y = 0,4 ·
                       c = 2,0 mm · dung sai 12,5 % */
(function (root) {
  'use strict';
  const C = root.PTW.calc;
  const D = root.PTW.data;
  const M = root.PTW.materials;
  const SEL = root.PTW.select;

  const BASE = { codeKey: 'b31_3', P: 1.0, S: 138.0, E: 1.0, W: 1.0, Y: 0.4,
                 c: 2.0, tol: 0.125, tolType: 'pct', structMin: 0,
                 endId: 'weld', groove: 0, fam: 'cs', minSched: '' };

  /* [NPS, D, t, tm, T'] tính tay theo pt (3a) */
  const REF = [
    ['1/2', 21.3, 0.077, 2.08, 2.424], ['3/4', 26.7, 0.096, 2.10, 2.511],
    ['1', 33.4, 0.121, 2.12, 2.958], ['1-1/2', 48.3, 0.174, 2.17, 3.220],
    ['2', 60.3, 0.218, 2.22, 3.421], ['2-1/2', 73.0, 0.264, 2.26, 4.515],
    ['3', 88.9, 0.321, 2.32, 4.804], ['4', 114.3, 0.413, 2.41, 5.268],
    ['6', 168.3, 0.608, 2.61, 6.221], ['8', 219.1, 0.792, 2.79, 7.158],
    ['10', 273.0, 0.986, 2.99, 8.111]
  ];

  function runVerification() {
    const rows = [];
    const chk = (name, got, want, tol) => rows.push({ name, got, want,
      ok: Math.abs(got - want) <= (tol === undefined ? 1e-3 : tol) });
    const yes = (name, ok) => rows.push({ name, got: ok ? 1 : 0, want: 1, ok: ok });
    const mk = o => Object.assign({}, BASE, o);

    for (const [nps, Do, t, tm, Tp] of REF) {
      const Tnom = D.wallOf(nps, 'STD');
      const r = C.compute('b31_3', mk({ D: Do, Tnom: Tnom }));
      chk('B31.3 NPS ' + nps + ' — t [mm]', r.t, t, 6e-4);
      chk('B31.3 NPS ' + nps + ' — tₘ = t + c [mm]', r.tm, tm, 6e-3);
      chk('B31.3 NPS ' + nps + ' — T′ = T_nom(1 − 12,5 %) [mm]', r.Tprime, Tp, 6e-4);
    }

    /* pt (3a) theo D và pt (3b) theo d phải cho cùng một t */
    {
      const o = mk({ D: 114.3, P: 8, S: 115, E: 0.85, W: 0.95, c: 1.5, Tnom: 0 });
      const r = C.compute('b31_3', o);
      const d2c = o.D - 2 * r.t;                   // = d + 2c
      const t3b = o.P * d2c / (2 * (o.S * o.E * o.W - o.P * (1 - o.Y)));
      chk('B31.3: pt (3a) khớp pt (3b) [mm]', r.t, t3b, 1e-9);
      chk('B31.3: E, W nhân vào S — tính tay [mm]', r.t,
          8 * 114.3 / (2 * (115 * 0.85 * 0.95 + 8 * 0.4)), 1e-12);
    }

    /* MAWP đảo ngược: đặt T_nom vừa khít tm thì Pmax phải bằng đúng P */
    const invert = (name, code, o) => {
      const r0 = C.compute(code, Object.assign({}, o, { Tnom: 0 }));
      const r = C.compute(code, Object.assign({}, o, { Tnom: r0.tOrder }));
      chk('MAWP đảo ngược — ' + name + ' [MPa]', r.Pmax, o.P, 1e-6);
      yes('Đặt đúng chiều dày tối thiểu thì phải đạt — ' + name, r.pass);
    };
    invert('B31.3 thành mỏng', 'b31_3', mk({ D: 114.3 }));
    invert('B31.3 thành dày', 'b31_3', mk({ D: 100, P: 90 }));
    invert('B31.3 dung sai mm', 'b31_3', mk({ D: 114.3, tolType: 'mm', tol: 0.3 }));
    invert('B31.3 dung sai API 5L đúc', 'b31_3', mk({ D: 323.9, P: 6, tolType: 'api_s', tol: 0 }));
    invert('B31.3 dung sai API 5L hàn', 'b31_3', mk({ D: 323.9, P: 6, tolType: 'api_w', tol: 0 }));
    invert('B31.1', 'b31_1', mk({ D: 114.3, P: 10, S: 118 }));
    invert('B31.1 D/tₘ < 6', 'b31_1', mk({ D: 60.3, P: 60, S: 118 }));
    invert('B31.8', 'b31_8', mk({ D: 508, P: 7, S: 359, F: 0.72, Tf: 1, tol: 0 }));

    /* Thành dày t ≥ D/6: khớp Lamé, và t chịu áp không phụ thuộc c */
    {
      const lame = 50 * (1 - Math.sqrt((138 - 90) / (138 + 90)));
      const r0 = C.compute('b31_3', mk({ D: 100, P: 90, c: 0, Tnom: 0 }));
      const r2 = C.compute('b31_3', mk({ D: 100, P: 90, c: 2, Tnom: 0 }));
      yes('B31.3: phát hiện thành dày t ≥ D/6', r0.thick === true);
      chk('B31.3 thành dày khớp Lamé, c = 0 [mm]', r0.t, lame, 1e-9);
      chk('B31.3 thành dày khớp Lamé, c = 2 [mm]', r2.t, lame, 1e-9);
      chk('B31.3 thành dày: Y = (d+2c)/(D+d+2c)', r2.Y,
          ((100 - 2 * r2.tm) + 4) / (100 + (100 - 2 * r2.tm) + 4), 1e-9);
      yes('B31.3: cảnh báo P/(S·E) > 0,385',
          r0.warnings.some(w => w.text.indexOf('0,385') >= 0));
    }

    /* B31.1: y = d/(d+D) khi D/tm < 6, có W, tính tay */
    {
      const r = C.compute('b31_1', mk({ D: 60.3, P: 60, S: 118, c: 1, Tnom: 0 }));
      const d = 60.3 - 2 * r.tm;
      chk('B31.1: y = d/(d+D) khi D/tₘ < 6', r.Y, d / (d + 60.3), 1e-9);
      chk('B31.1: nghiệm tự nhất quán [mm]', r.tm,
          60 * 60.3 / (2 * (118 + 60 * r.Y)) + 1, 1e-9);
      const w = C.compute('b31_1', mk({ D: 114.3, P: 5, S: 118, W: 0.9, c: 0, Tnom: 0 }));
      chk('B31.1: W có mặt trong phương trình [mm]', w.t,
          5 * 114.3 / (2 * (118 * 0.9 + 5 * 0.4)), 1e-12);
    }

    /* B31.8 tính tay */
    {
      const o = mk({ D: 508, P: 7, S: 359, F: 0.72, Tf: 1, c: 0, tol: 0, Tnom: 0 });
      const r = C.compute('b31_8', o);
      chk('B31.8 — t [mm]', r.t, 6.8787, 1e-3);
      chk('B31.8: không trừ dung sai thì đặt hàng = t [mm]', r.tOrder, r.t, 1e-12);
    }

    /* Chiều dày cộng thêm và dung sai */
    chk('Ren NPT 1/8 — h [mm]', D.threadDepth('1/8'), 0.753, 1e-3);
    chk('Ren NPT 3/8 — h [mm]', D.threadDepth('3/8'), 1.129, 1e-3);
    chk('Ren NPT 1/2 — h [mm]', D.threadDepth('1/2'), 1.451, 1e-3);
    chk('Ren NPT 2 — h [mm]', D.threadDepth('2'), 1.767, 1e-3);
    chk('Ren NPT 2-1/2 — h [mm]', D.threadDepth('2-1/2'), 2.540, 1e-3);
    {
      const r = SEL.runRange(mk({ endId: 'npt', c: 1 }), ['2'])[0];
      chk('c = ăn mòn + ren [mm]', r.tm - r.t, 1 + 0.8 * 25.4 / 11.5, 1e-9);
      const g = SEL.runRange(mk({ endId: 'groove', groove: 1.6, c: 0 }), ['4'])[0];
      chk('B31.3: rãnh cộng 0,5 mm dung sai [mm]', g.tm - g.t, 2.1, 1e-9);
      const g1 = SEL.runRange(mk({ codeKey: 'b31_1', S: 118, endId: 'groove', groove: 1.6, c: 0 }), ['4'])[0];
      chk('B31.1: rãnh cộng 0,40 mm dung sai [mm]', g1.tm - g1.t, 2.0, 1e-9);
      const b8 = mk({ codeKey: 'b31_8', S: 358.5, F: 0.72, Tf: 1, tol: 0, c: 0, P: 2, endId: 'npt' });
      chk('B31.8: ống ren NPS 4 không mỏng hơn STD [mm]', SEL.runRange(b8, ['4'])[0].need, 6.02, 1e-9);
      chk('B31.8: ống hàn NPS 4 không bị ép STD [mm]',
          SEL.runRange(Object.assign({}, b8, { endId: 'weld' }), ['4'])[0].need,
          2 * 114.3 / (2 * 358.5 * 0.72), 1e-9);
      const m = C.compute('b31_3', mk({ D: 114.3, tolType: 'mm', tol: 0.3, Tnom: 0 }));
      chk('Dung sai mm: đặt hàng = tₘ + 0,3 [mm]', m.tOrder, m.tm + 0.3, 1e-12);
    }

    /* API 5L Bảng 11: [loại, tm, chiều dày đặt hàng nhỏ nhất] */
    for (const [ty, tm, want] of [['api_s', 3, 3.5], ['api_s', 7, 8], ['api_s', 21.9, 25],
      ['api_s', 26, 29], ['api_s', 27, 30], ['api_s', 36, 40],
      ['api_w', 4, 4.5], ['api_w', 9, 10], ['api_w', 14, 15.5]]) {
      const o = { tolType: ty };
      const T = C.orderFor(o, tm);
      chk('Dung sai ' + (ty === 'api_s' ? 'API 5L đúc' : 'API 5L hàn') + ', tₘ = ' + tm + ' [mm]', T, want, 1e-9);
      yes('Đặt ' + want + ' mm vẫn còn ≥ ' + tm + ' mm', T - C.underTol(o, T) >= tm - 1e-9);
    }

    /* Chọn schedule nhẹ nhất theo chiều dày, không theo tên */
    {
      const a = SEL.runRange(mk({ P: 6, c: 0 }), ['18'])[0];
      chk('NPS 18 cần ' + a.tOrder.toFixed(2) + ' mm → chọn [mm]', a.chosen.Tnom, 12.70, 1e-9);
      const b = SEL.runRange(mk({ P: 22.8, c: 0 }), ['8'])[0];
      chk('NPS 8 cần ' + b.tOrder.toFixed(2) + ' mm → chọn [mm]', b.chosen.Tnom, 20.62, 1e-9);
      const x = SEL.runRange(mk({ P: 24.5, c: 0 }), ['8'])[0];
      chk('NPS 8 cần ' + x.tOrder.toFixed(2) + ' mm → XXS trước 160 [mm]', x.chosen.Tnom, 22.23, 1e-9);
      const s = SEL.runRange(mk({ c: 0, structMin: 5 }), ['4'])[0];
      chk('Chiều dày tối thiểu kết cấu 5 mm, NPS 4 → chọn [mm]', s.chosen.Tnom, 6.02, 1e-9);
    }

    /* Bảng ống theo họ vật liệu, ren trên 5S/10S, schedule tối thiểu */
    {
      const pick = o => SEL.runRange(mk(Object.assign({ c: 0 }, o)), [o.nps])[0].chosen;
      yes('Thép carbon không chọn 5S / 10S', !/S$/.test(pick({ nps: '2', fam: 'cs' }).sched));
      yes('Thép không gỉ chọn được 5S', pick({ nps: '2', fam: 'ss' }).sched === '5S');
      yes('Ren NPT không đặt trên 5S / 10S (B36.19M)',
        !/^(5S|10S)/.test(pick({ nps: '2', fam: 'ss', endId: 'npt_d' }).sched));
      chk('Không mỏng hơn STD, NPS 6 → chọn [mm]', pick({ nps: '6', minSched: 'STD' }).Tnom, 7.11, 1e-9);
      chk('B31.3 ren NPS 1 thép carbon ≥ Sch 80 [mm]', pick({ nps: '1', endId: 'npt' }).Tnom, 4.55, 1e-9);
      chk('B31.3 ren NPS 2 thép carbon ≥ Sch 40 [mm]',
        D.codeMin('b31_3', 'npt', '2', 'cs').t, 3.91, 1e-9);
      chk('B31.3 ren NPS 1 thép không gỉ ≥ Sch 40S [mm]',
        D.codeMin('b31_3', 'npt', '1', 'ss').t, 3.38, 1e-9);
      yes('B31.3 ren NPS 8 không được chọn', pick({ nps: '8', endId: 'npt' }) === null);
      yes('Category D không xét Bảng 314.2.1', D.codeMin('b31_3', 'npt_d', '1', 'cs') === null);
    }

    /* Bảng tính Excel tham chiếu: P = 8,6 MPa, c = 3 mm, dung sai 12,5 %, NPS 18 và 20 */
    {
      const b8 = mk({ codeKey: 'b31_8', P: 8.6, S: 240, F: 0.6, Tf: 1, c: 3 });
      const b3 = mk({ P: 8.6, c: 3 });
      for (const [b, nps, t, sch] of [[b8, '18', 13.646528, 19.05], [b8, '20', 15.169444, 26.19],
                                      [b3, '18', 13.893524, 23.83], [b3, '20', 15.444005, 26.19]]) {
        const r = SEL.runRange(b, [nps])[0];
        const name = (b === b8 ? 'B31.8' : 'B31.3') + ' Excel NPS ' + nps;
        chk(name + ' — t [mm]', r.t, t, 1e-5);
        chk(name + ' — tₘ [mm]', r.tm, t + 3, 1e-5);
        chk(name + ' — chiều dày nhẹ nhất đạt [mm]', r.chosen.Tnom, sch, 1e-9);
      }
    }

    /* Bảng tra */
    chk('S A106 Gr.B đến 204 °C [MPa]', M.levels('b31_3', 'a106b')[1].S, 137, 1e-9);
    chk('S A312 TP304 đến 204 °C [MPa]', M.levels('b31_3', 'a312_304')[1].S, 128, 1e-9);
    chk('S A312 TP316L đến 427 °C [MPa]', M.levels('b31_3', 'a312_316l').slice(-1)[0].S, 88.9, 1e-9);
    chk('F giao cắt đường mặt cứng không ống lồng, Class 2', D.F_TABLE[3].F[2], 0.5, 1e-9);
    chk('F thiết bị tách lỏng, B31.8-2014', D.F_TABLE.find(x => x.id === 'f14b').F[0], 0.4, 1e-9);
    chk('SMYS API 5L Gr.B, bản 44 trở đi [MPa]', M.levels('b31_8', 'api5l_b')[0].S, 245, 1e-9);
    chk('SMYS API 5L Gr.B, B31.8-2014 Phụ lục D [MPa]', M.levels('b31_8', 'api5l_b')[1].S, 241, 1e-9);
    chk('NPS 1-1/2 XXS [mm]', D.wallOf('1-1/2', 'XXS'), 10.15, 1e-9);
    chk('F tuyến ống, Class 1 Div 2', D.F_TABLE[0].F[1], 0.72, 1e-9);
    yes('Vật liệu A106 chỉ cho phép ống đúc', M.joints('a106b').join() === 'smls');

    /* Chiều tác động: mỗi thông số đổi 10 % theo hướng bất lợi phải làm ống dày lên */
    for (const [code, o] of [['b31_3', {}], ['b31_1', { S: 118 }],
                             ['b31_8', { S: 359, F: 0.72, Tf: 1 }]]) {
      const it = SEL.sensitivity(mk(Object.assign({ codeKey: code, P: 5, endId: 'npt' }, o)),
                                 '6').items;
      yes('Chiều tác động đúng dấu — ' + code, it.every(x => x.dOrder > 0));
    }

    /* B31.1: nhập trị ống đúc rồi nhân E, hay nhập thẳng trị SE (E = 1), phải ra như nhau */
    {
      const a = C.compute('b31_1', mk({ D: 114.3, P: 5, S: 118, E: 0.85, Tnom: 0 }));
      const b = C.compute('b31_1', mk({ D: 114.3, P: 5, S: 118 * 0.85, E: 1, Tnom: 0 }));
      chk('B31.1: S rồi nhân E bằng nhập thẳng SE [mm]', a.tm, b.tm, 1e-12);
    }

    /* S không được dùng lẫn giữa các bộ tiêu chuẩn */
    yes('S của B31.3 không tự điền cho B31.1', M.preset('b31_1', 'a106b') === null);

    /* Số liệu sai phải báo lỗi, không tính bừa */
    const rejects = (name, code, o) => {
      let threw = false;
      try { C.compute(code, mk(Object.assign({ D: 114.3, Tnom: 0 }, o))); }
      catch (e) { threw = true; }
      yes('Từ chối ' + name, threw);
    };
    rejects('thiếu S', 'b31_3', { S: NaN });
    rejects('P = 0', 'b31_3', { P: 0 });
    rejects('E = 0', 'b31_3', { E: 0 });
    rejects('E > 1', 'b31_3', { E: 1.2 });
    rejects('W > 1', 'b31_3', { W: 1.1 });
    rejects('Y để trống', 'b31_3', { Y: NaN });
    rejects('c âm', 'b31_3', { c: -1 });
    rejects('dung sai âm', 'b31_3', { tol: -0.2 });
    rejects('P ≥ S·E·W', 'b31_3', { P: 200 });
    rejects('thiếu S (B31.1)', 'b31_1', { S: NaN });
    rejects('F > 0,8 (B31.8)', 'b31_8', { S: 359, F: 0.9, Tf: 1 });

    return rows;
  }

  root.PTW = root.PTW || {};
  root.PTW.verify = { runVerification, BASE, REF };
})(typeof globalThis !== 'undefined' ? globalThis : this);
