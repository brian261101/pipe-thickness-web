/* Chạy tính cho cả dải NPS, chọn schedule nhẹ nhất còn đạt, và phân tích
   thông số nào đang quyết định chiều dày. */
(function (root) {
  'use strict';
  const D = root.PTW.data;
  const C = root.PTW.calc;

  /* base: { codeKey, P, S, E, W, Y, F, Tf, c (ăn mòn), endId, groove,
             tol, tolType, structMin, minSched, fam ('cs' | 'ss') } */
  function inputFor(base, nps) {
    const cMech = D.endDepth(base.endId, nps, base.groove, base.codeKey);
    return Object.assign({}, base, {
      D: D.OD[nps], cCorr: base.c, cMech: cMech, c: base.c + cMech, Tnom: 0
    });
  }

  /* Giới hạn dưới của chiều dày: kết cấu, schedule tối thiểu dự án chọn, và quy
     định của tiêu chuẩn cho ống ren / rãnh. Trả về giới hạn lớn nhất. */
  function floorFor(base, nps) {
    const list = [{ t: base.structMin || 0, name: 'chiều dày tối thiểu kết cấu' }];
    if (base.minSched) {
      list.push({ t: D.wallOf(nps, base.minSched) || 0,
                  name: 'không mỏng hơn ' + base.minSched });
    }
    const cm = D.codeMin(base.codeKey, base.endId, nps, base.fam);
    if (cm) list.push(cm);
    return list.reduce((a, b) => b.t > a.t ? b : a);
  }

  /* Thành phần lớn nhất trong chiều dày phải đặt hàng */
  function governing(row, floor) {
    if (floor.t > row.tOrder) return floor.name;
    const parts = [['áp suất (t)', row.t], ['dư ăn mòn', row.cCorr],
                   ['ren / rãnh', row.cMech], ['dung sai chế tạo', row.tolAdd]];
    return parts.reduce((a, b) => b[1] > a[1] ? b : a)[0];
  }

  /* fixedSched: nếu đặt thì ép dùng schedule này thay vì tự chọn */
  function runRange(base, npsList, fixedSched) {
    const rows = [];
    for (const nps of npsList) {
      const o = inputFor(base, nps);
      if (!o.D) continue;
      const row = { nps: nps, DN: D.DN[nps], Do: o.D,
                    cCorr: o.cCorr, cMech: o.cMech, c: o.c };
      let bare;
      try {
        bare = C.compute(base.codeKey, o);
      } catch (exc) {
        row.error = exc.message;
        rows.push(row);
        continue;
      }
      Object.assign(row, { t: bare.t, tm: bare.tm, tOrder: bare.tOrder, Y: bare.Y,
        thick: bare.thick, tolAdd: bare.tOrder - bare.tm, warnings: bare.warnings.slice() });
      const floor = floorFor(base, nps);
      row.need = Math.max(bare.tOrder, floor.t);
      row.gov = governing(row, floor);
      if (floor.basis && floor.t > bare.tOrder) {
        row.warnings.push({ lv: 'info', text: floor.name + ' quyết định chiều dày.', basis: floor.basis });
      }
      const banned = base.endId === 'npt' && base.codeKey === 'b31_3' && !D.upTo(nps, '6');
      if (banned) {
        row.warnings.push({ lv: 'bad',
          text: 'Ống ren lớn hơn NPS 6 không dùng cho Normal Fluid Service.',
          basis: 'ASME B31.3 Bảng 314.2.1' });
      }
      if (D.isThread(base.endId) && base.codeKey === 'b31_1' && base.P > 0.7) {
        row.warnings.push({ lv: 'warn',
          text: 'Ống thép ren dùng cho hơi trên 1,75 MPa, hoặc nước nóng trên 0,7 MPa, phải là ' +
                'ống đúc và từ Sch 80 trở lên.', basis: 'ASME B31.1 §104.1.2 (c)' });
      }
      if (base.codeKey === 'b31_8' && base.fam === 'ss') {
        row.warnings.push({ lv: 'warn',
          text: 'B31.8 không liệt kê ống thép không gỉ A312 trong Phụ lục D và bảng E — cần chấp ' +
                'thuận riêng.', basis: 'ASME B31.8 Phụ lục D, Bảng 841.1.7-1' });
      }

      if (row.c > 0 && row.c / row.t > 3) {
        row.warnings.push({ lv: 'info',
          text: 'Chiều dày cộng thêm c lớn hơn 3 lần chiều dày chịu áp t — c quyết định ' +
                'chiều dày ống, không phải áp suất. Nên xem lại trị số c.', basis: '' });
      }

      /* B36.19M ghi chú (1): chiều dày 5S, 10S không được tiện ren */
      const noThread = w => D.isThread(base.endId) && base.fam === 'ss' &&
        w.names.some(n => n === '5S' || n === '10S');
      const list = D.walls(nps, base.fam).filter(w => !banned &&
        (!fixedSched || w.names.indexOf(fixedSched) >= 0) && !noThread(w));
      let chosen = null;
      for (const w of list) {
        const r = C.compute(base.codeKey, Object.assign({}, o, { Tnom: w.t }));
        if (r.pass && w.t >= floor.t - 1e-9) {
          chosen = { sched: w.label, Tnom: w.t, Tprime: r.Tprime, margin: r.margin,
                     Pmax: r.Pmax, ratio: r.ratio };
          break;
        }
      }
      row.chosen = chosen;
      if (!chosen && !banned) {
        row.warnings.push({ lv: 'bad',
          text: fixedSched && !list.length
            ? ('NPS ' + nps + ' không có schedule ' + fixedSched + ' trong bảng.')
            : ((fixedSched ? 'Schedule ' + fixedSched + ' KHÔNG đạt cho NPS ' + nps
                           : 'Không schedule nào trong bảng đạt cho NPS ' + nps) +
               '. Cần chiều dày đặt hàng ≥ ' + row.need.toFixed(2) + ' mm.'),
          basis: '' });
      }
      rows.push(row);
    }
    return rows;
  }

  /* Phép thay số cho một cỡ ống — hiện ở màn hình, PDF, Excel và báo cáo */
  function explain(base, nps) {
    const o = inputFor(base, nps);
    const r = C.compute(base.codeKey, o);
    const f = (x, n) => x.toFixed(n);
    const out = [];
    const SEW = o.S * o.E * o.W;
    if (base.codeKey === 'b31_8') {
      out.push('t = P·D / (2·S·F·E·T) = ' + f(o.P, 3) + ' × ' + f(o.D, 1) + ' / (2 × ' +
        f(o.S, 1) + ' × ' + f(o.F, 2) + ' × ' + f(o.E, 2) + ' × ' + f(o.Tf, 3) + ') = ' +
        f(r.t, 3) + ' mm');
    } else if (base.codeKey === 'b31_3' && r.thick) {
      out.push('t = (D/2)·[1 − √((SEW − P)/(SEW + P))] = ' + f(o.D / 2, 2) + ' × [1 − √((' +
        f(SEW, 2) + ' − ' + f(o.P, 3) + ') / (' + f(SEW, 2) + ' + ' + f(o.P, 3) + '))] = ' +
        f(r.t, 3) + ' mm   (thành dày, Y = ' + f(r.Y, 3) + ')');
    } else {
      out.push('t = P·D / [2·(S·E·W + P·' + (base.codeKey === 'b31_1' ? 'y' : 'Y') +
        ')] = ' + f(o.P, 3) + ' × ' + f(o.D, 1) + ' / [2 × (' + f(o.S, 1) + ' × ' +
        f(o.E, 2) + ' × ' + f(o.W, 2) + ' + ' + f(o.P, 3) + ' × ' + f(r.Y, 3) + ')] = ' +
        f(r.t, 3) + ' mm');
    }
    out.push('c = ăn mòn + ren/rãnh = ' + f(o.cCorr, 2) + ' + ' + f(o.cMech, 3) + ' = ' +
      f(o.c, 3) + ' mm');
    out.push('tₘ = t + c = ' + f(r.t, 3) + ' + ' + f(o.c, 3) + ' = ' + f(r.tm, 3) + ' mm');
    out.push(C.isApi(o)
      ? 'Đặt hàng ≥ tₘ + dung sai API 5L Bảng 11 = ' + f(r.tm, 3) + ' + ' + f(r.tOrder - r.tm, 3) +
        ' = ' + f(r.tOrder, 3) + ' mm'
      : o.tolType === 'mm'
      ? 'Đặt hàng ≥ tₘ + dung sai = ' + f(r.tm, 3) + ' + ' + f(o.tol, 2) + ' = ' +
        f(r.tOrder, 3) + ' mm'
      : 'Đặt hàng ≥ tₘ / (1 − dung sai) = ' + f(r.tm, 3) + ' / (1 − ' + f(o.tol, 3) +
        ') = ' + f(r.tOrder, 3) + ' mm');
    const floor = floorFor(base, nps);
    if (floor.t > r.tOrder) {
      out.push(floor.name + ': ' + f(floor.t, 2) + ' mm lớn hơn → lấy ' + f(floor.t, 2) + ' mm');
    }
    return out;
  }

  /* Đổi từng thông số 10 % theo hướng làm ống dày lên, các số khác giữ nguyên */
  function sensitivity(base, nps) {
    const isB8 = base.codeKey === 'b31_8';
    const ref = C.compute(base.codeKey, inputFor(base, nps));
    const list = [
      ['P', 'P', 'Áp suất thiết kế', +1],
      ['D', 'D', 'Đường kính ngoài', +1],
      ['S', 'S', isB8 ? 'SMYS' : 'Ứng suất cho phép', -1],
      ['E', 'E', 'Hệ số mối hàn dọc', -1]
    ].concat(isB8
      ? [['F', 'F', 'Hệ số thiết kế', -1], ['Tf', 'T', 'Hệ số giảm bền', -1]]
      : [['W', 'W', 'Hệ số giảm bền mối hàn', -1],
         ['Y', base.codeKey === 'b31_1' ? 'y' : 'Y', 'Hệ số vật liệu', -1]])
      .concat([['cCorr', 'c', 'Dư ăn mòn', +1], ['cMech', 'c', 'Chiều sâu ren / rãnh', +1],
               ['tol', 'tol', 'Dung sai chế tạo', +1]]);
    const items = list.filter(x => x[0] !== 'tol' || !C.isApi(base)).map(([key, sym, name, sign]) => {
      const o = inputFor(base, nps);
      const value = o[key];
      o[key] = value * (1 + 0.1 * sign);
      o.c = o.cCorr + o.cMech;
      const r = C.compute(base.codeKey, o);
      return { key, sym, name, sign, value,
               dOrder: r.tOrder - ref.tOrder, pct: (r.tOrder / ref.tOrder - 1) * 100 };
    });
    return { ref: ref, items: items };
  }

  /* Tổng hợp cảnh báo, gộp trùng lặp theo nội dung */
  function collectWarnings(rows) {
    const seen = new Map();
    for (const r of rows) {
      for (const w of (r.warnings || [])) {
        const key = w.lv + '|' + w.text;
        if (!seen.has(key)) seen.set(key, { w: w, nps: [] });
        seen.get(key).nps.push(r.nps);
      }
    }
    const rank = { bad: 0, warn: 1, info: 2 };
    return Array.from(seen.values())
      .sort((a, b) => (rank[a.w.lv] ?? 3) - (rank[b.w.lv] ?? 3));
  }

  root.PTW = root.PTW || {};
  root.PTW.select = { runRange, collectWarnings, explain, sensitivity, inputFor, floorFor };
})(typeof globalThis !== 'undefined' ? globalThis : this);
