/* Xuất báo cáo tính toán chiều dày thành ống. */
(function (root) {
  'use strict';
  const D = root.PTW.data;

  const LINE = '='.repeat(96);
  const THIN = '-'.repeat(96);
  const pad = (s, n) => String(s).padEnd(n);
  const lp = (s, n) => String(s).padStart(n);

  function wrap(t, w) {
    const words = String(t).split(/\s+/);
    const out = []; let cur = '';
    for (const x of words) {
      if (cur.length + x.length + 1 > w) { out.push(cur); cur = x; }
      else cur = cur ? cur + ' ' + x : x;
    }
    if (cur) out.push(cur);
    return out;
  }

  function tolText(ctx) {
    if (ctx.tolType === 'api_s') return 'API 5L Bảng 11 (ống đúc)';
    if (ctx.tolType === 'api_w') return 'API 5L Bảng 11 (ống hàn)';
    return ctx.tolType === 'mm' ? ctx.tol.toFixed(2) + ' mm' : (ctx.tol * 100).toFixed(1) + ' %';
  }

  /* Bảng thông số vào, dùng chung cho báo cáo, PDF và Excel:
     [ký hiệu, diễn giải, trị số, số lẻ, đơn vị]. Chỉ liệt kê hệ số có mặt
     trong phương trình của bộ tiêu chuẩn đã chọn. */
  function params(ctx) {
    const isB8 = ctx.codeKey === 'b31_8';
    const p = [['P', 'Áp suất thiết kế bên trong', ctx.P, 3, 'MPa'],
      ['S', isB8 ? 'SMYS của vật liệu' : 'Ứng suất cho phép của vật liệu', ctx.S, 2, 'MPa'],
      ['', 'nguồn S: ' + ctx.Ssource, null, 0, ''],
      ['E', 'Hệ số mối hàn dọc — ' + ctx.jointLabel + ' (' + ctx.eRef + ')', ctx.E, 2, '']];
    if (isB8) {
      p.push(['F', 'Hệ số thiết kế (B31.8 Bảng 841.1.6-1 / -2)', ctx.F, 2, '']);
      p.push(['', ctx.FLabel, null, 0, '']);
      p.push(['T', 'Hệ số giảm bền (B31.8 Bảng 841.1.8-1)', ctx.Tf, 3, '']);
    } else {
      const b1 = ctx.codeKey === 'b31_1';
      p.push(['W', ctx.welded
        ? 'Hệ số giảm bền mối hàn (' + (b1 ? 'B31.1 Bảng 102.4.7-1' : 'B31.3 Bảng 302.3.5') + ')'
        : 'Hệ số giảm bền mối hàn — ống đúc, không áp dụng', ctx.W, 2, '']);
      p.push([b1 ? 'y' : 'Y', 'Hệ số vật liệu (' +
        (b1 ? 'B31.1 Bảng 104.1.2-1' : 'B31.3 Bảng 304.1.1') + ')', ctx.Y, 3, '']);
    }
    p.push(['c', 'Dư ăn mòn / mài mòn', ctx.c, 2, 'mm']);
    p.push(['', 'Đầu nối: ' + ctx.endLabel +
      (D.isThread(ctx.endId) ? ' — chiều sâu ren theo từng NPS, cộng vào c' : '') +
      (ctx.endId === 'groove' ? ' — sâu ' + ctx.groove.toFixed(2) + ' + ' +
        D.GROOVE_TOL[ctx.codeKey].toFixed(2) + ' mm, cộng vào c' : ''),
      null, 0, '']);
    if (/^api/.test(ctx.tolType)) {
      p.push(['', 'Dung sai chế tạo (âm): ' + tolText(ctx), null, 0, '']);
    } else {
      p.push(['', 'Dung sai chế tạo (âm)', ctx.tolType === 'mm' ? ctx.tol : ctx.tol * 100,
        ctx.tolType === 'mm' ? 2 : 1, ctx.tolType === 'mm' ? 'mm' : '%']);
    }
    if (ctx.structMin > 0) {
      p.push(['', 'Chiều dày tối thiểu kết cấu (yêu cầu dự án)', ctx.structMin, 2, 'mm']);
    }
    p.push(['', 'Bảng ống: ' + ctx.famLabel +
      (ctx.minSched ? '; không mỏng hơn ' + ctx.minSched : ''), null, 0, '']);
    return p;
  }

  const LIMITS = [
    'Chỉ tính chiều dày ống thẳng chịu ÁP SUẤT BÊN TRONG. Chưa xét: áp suất ngoài và chân ' +
    'không, tải trọng bền vững và tải thỉnh thoảng, ứng suất giãn nở, mỏi, rung, và các bộ ' +
    'phận như chỗ rẽ nhánh, co, côn giảm, mặt bích.',
    'S, E, W, Y, F, T do người lập chọn; công cụ không kiểm tra được trị số đó có đúng mác ' +
    'thép, dạng sản phẩm và điều kiện làm việc của dự án hay không.',
    'Bảng kích thước ống là dữ liệu tham khảo — phải đối chiếu ASME B36.10M / B36.19M bản ' +
    'hiện hành.',
    'Hồ sơ phát hành phải được kỹ sư có thẩm quyền kiểm tra độc lập.'
  ];

  function build(ctx, rows, warns) {
    const o = [];
    o.push('\n' + LINE + '\nTÍNH TOÁN CHIỀU DÀY THÀNH ỐNG\n' + LINE + '\n\n');
    o.push('Lập lúc      : ' + new Date().toLocaleString('vi-VN') + '\n');
    o.push('Bộ tiêu chuẩn: ' + ctx.codeName + '\n');
    o.push('Phương trình : ' + ctx.eq + '\n');
    o.push('Tham chiếu   : ' + ctx.ref + '\n');

    o.push('Vật liệu     : ' + ctx.matName + '\n');

    o.push('\n1. THÔNG SỐ VÀ HỆ SỐ\n' + THIN + '\n');
    for (const [sym, desc, val, n, unit] of params(ctx)) {
      o.push(pad(sym, 4) + pad(desc, 72) +
        (val === null ? '' : ' = ' + lp(val.toFixed(n), 9) + ' ' + unit) + '\n');
    }

    o.push('\n2. THAY SỐ — NPS ' + ctx.exNps + '\n' + THIN + '\n');
    for (const l of ctx.explain) o.push(l + '\n');

    o.push('\n3. BẢNG TÍNH THEO KÍCH CỠ\n' + THIN + '\n');
    o.push(pad('NPS', 7) + lp('DN', 5) + lp('D', 9) + lp('t', 9) + lp('c', 7) + lp('tm', 9) +
      lp('Đặt≥', 9) + '  ' + pad('Sched', 9) + lp('Tnom', 8) + lp("T'", 8) +
      lp('Dư', 8) + lp('MAWP', 9) + '  ' + pad('KQ', 10) + ctx.thickLabel + '\n');
    for (const r of rows) {
      if (r.error) { o.push(pad(r.nps, 7) + '  LỖI: ' + r.error + '\n'); continue; }
      const ch = r.chosen;
      o.push(pad(r.nps, 7) + lp(r.DN, 5) + lp(r.Do.toFixed(1), 9) +
        lp(r.t.toFixed(3), 9) + lp(r.c.toFixed(2), 7) + lp(r.tm.toFixed(2), 9) + lp(r.need.toFixed(2), 9) +
        '  ' + pad(ch ? ch.sched : '—', 9) +
        lp(ch ? ch.Tnom.toFixed(2) : '—', 8) +
        lp(ch ? ch.Tprime.toFixed(3) : '—', 8) +
        lp(ch ? ch.margin.toFixed(2) : '—', 8) +
        lp(ch ? ch.Pmax.toFixed(2) : '—', 9) +
        '  ' + pad(ch ? 'ĐẠT' : 'KHÔNG ĐẠT', 10) +
        (ctx.thickLabel ? (r.thick ? 'KHÔNG' : 'CÓ') : '') + '\n');
    }

    o.push('\nGiải thích cột:\n');
    o.push('  t      chiều dày chịu áp suất bên trong\n');
    o.push('  tm     chiều dày tối thiểu yêu cầu = t + c\n');
    o.push('  Đặt≥   chiều dày danh nghĩa tối thiểu phải ĐẶT HÀNG = tm cộng dung sai chế tạo\n');
    o.push("  T'     chiều dày còn lại sau khi trừ dung sai chế tạo\n");
    o.push("  Dư     T' − tm, phần dư so với yêu cầu\n");
    o.push('  MAWP   áp suất lớn nhất cho phép của ống đã chọn, tính ngược từ cùng phương trình\n');

    if (warns && warns.length) {
      o.push('\n4. CẢNH BÁO VÀ GHI CHÚ\n' + THIN + '\n');
      const mark = { bad: '[QUAN TRỌNG]', warn: '[LƯU Ý]     ', info: '[thông tin] ' };
      for (const it of warns) {
        o.push((mark[it.w.lv] || '            ') + ' ' +
          (it.nps.length ? '(NPS ' + it.nps.join(', ') + ') ' : '') + '\n');
        for (const l of wrap(it.w.text, 84)) o.push('              ' + l + '\n');
        if (it.w.basis) o.push('              cơ sở: ' + it.w.basis + '\n');
        o.push('\n');
      }
    }

    o.push('\nGIỚI HẠN CỦA KẾT QUẢ\n' + THIN + '\n');
    for (const p of LIMITS) {
      for (const l of wrap(p, 92)) o.push('  ' + l + '\n');
      o.push('\n');
    }
    return o.join('');
  }

  root.PTW = root.PTW || {};
  root.PTW.report = { build, params, tolText, LIMITS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
