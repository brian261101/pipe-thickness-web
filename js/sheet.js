/* Dựng "tờ tính toán" để in ra PDF.

   Dùng chính bộ in của trình duyệt (Ctrl+P → Lưu thành PDF) nên PDF có chữ
   chọn/tìm được, tiếng Việt hiển thị đúng, và không phải nhúng thư viện nào.
   Bố cục theo đúng dạng một tờ tính toán kỹ thuật: khung tên, khối tham số
   ký hiệu : diễn giải : trị số, bảng kết quả, cảnh báo, chân trang. */
(function (root) {
  'use strict';
  const RP = root.PTW.report;

  const esc = s => String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function paramRow(sym, desc, val, unit) {
    return '<tr><td class="sym">' + esc(sym) + '</td><td class="dsc">' + esc(desc) +
      '</td><td class="val">' + esc(val) + '</td><td class="unt">' + esc(unit || '') +
      '</td></tr>';
  }

  /* meta: { project, item, docNo, rev, by, checked, approved, date, client } */
  function build(meta, ctx, rows, warns) {
    const h = [];

    // Khung tên chỉ còn phần tiêu đề: tên công ty bỏ đi, logo thêm ở bản Excel.
    h.push('<div class="sh-title">');
    h.push('<table class="sh-tb"><tr>');
    h.push('<td class="c"><div class="t1">' + esc(meta.project || '') + '</div>' +
           '<div class="t2">TÍNH TOÁN CHIỀU DÀY THÀNH ỐNG</div></td>');
    h.push('</tr></table></div>');

    h.push('<table class="sh-meta"><tr>' +
      '<td><b>Hạng mục</b>: ' + esc(meta.item || '—') + '</td>' +
      '<td><b>Số tài liệu</b>: ' + esc(meta.docNo || '—') + '</td>' +
      '<td><b>Rev</b>: ' + esc(meta.rev || '0') + '</td>' +
      '<td><b>Ngày</b>: ' + esc(meta.date || '') + '</td>' +
      '</tr><tr>' +
      '<td><b>Người lập</b>: ' + esc(meta.by || '') + '</td>' +
      '<td><b>Kiểm tra</b>: ' + esc(meta.checked || '') + '</td>' +
      '<td><b>Phê duyệt</b>: ' + esc(meta.approved || '') + '</td>' +
      '<td><b>Vật liệu</b>: ' + esc(ctx.matName) + '</td>' +
      '</tr></table>');

    h.push('<div class="sh-h">1. CƠ SỞ TÍNH TOÁN</div>');
    h.push('<table class="sh-kv">' +
      '<tr><td class="k">Bộ tiêu chuẩn</td><td>: ' + esc(ctx.codeName) + '</td></tr>' +
      '<tr><td class="k">Vật liệu</td><td>: ' + esc(ctx.matName) + ', ' +
        esc(ctx.jointLabel) + '</td></tr>' +
      (meta.cls ? '<tr><td class="k">Cấp áp suất</td><td>: ' + esc(meta.cls) + '</td></tr>' : '') +
      '</table>');
    h.push('<div class="sh-eq">' + esc(ctx.eq) +
      '<div class="ref">' + esc(ctx.ref) + '</div></div>');

    h.push('<div class="sh-h">2. THÔNG SỐ VÀ HỆ SỐ</div>');
    h.push('<table class="sh-par">');
    for (const [sym, desc, val, n, unit] of RP.params(ctx)) {
      h.push(val === null
        ? '<tr><td></td><td class="dsc sub">' + esc(desc) + '</td><td></td><td></td></tr>'
        : paramRow(sym, desc, val.toFixed(n), unit));
    }
    h.push('</table>');
    h.push('<div class="sh-eq sh-calc"><b>Thay số — NPS ' + esc(ctx.exNps) + '</b><br>' +
      ctx.explain.map(esc).join('<br>') + '</div>');

    h.push('<div class="sh-h">3. KẾT QUẢ</div>');
    h.push('<table class="sh-res"><thead><tr>' +
      '<th rowspan="2">Kích cỡ<br>(NPS)</th><th rowspan="2">D</th>' +
      '<th rowspan="2">t</th><th rowspan="2">c</th><th rowspan="2">tₘ=t+c</th>' +
      '<th rowspan="2">Đặt hàng<br>tối thiểu</th>' +
      '<th colspan="2">T<sub>nom</sub> đã chọn</th>' +
      '<th rowspan="2">T′</th><th rowspan="2">MAWP<br>[MPa]</th>' +
      '<th rowspan="2">Kết quả</th>' +
      (ctx.thickLabel ? '<th rowspan="2">Kiểm tra<br>(' + esc(ctx.thickLabel) + ')</th>' : '') +
      '</tr><tr><th>Chiều dày</th><th>Schedule</th></tr></thead><tbody>');
    for (const r of rows) {
      if (r.error) {
        h.push('<tr><td>' + esc(r.nps) + '</td><td colspan="11" class="no">LỖI: ' +
          esc(r.error) + '</td></tr>');
        continue;
      }
      const ch = r.chosen;
      h.push('<tr>' +
        '<td>' + esc(r.nps) + '</td>' +
        '<td>' + r.Do.toFixed(1) + '</td>' +
        '<td>' + r.t.toFixed(3) + '</td>' +
        '<td>' + r.c.toFixed(2) + '</td>' +
        '<td>' + r.tm.toFixed(2) + '</td>' +
        '<td>' + r.need.toFixed(2) + '</td>' +
        '<td class="hi">' + (ch ? ch.Tnom.toFixed(2) : '—') + '</td>' +
        '<td class="hi">' + (ch ? esc(ch.sched) : '—') + '</td>' +
        '<td>' + (ch ? ch.Tprime.toFixed(3) : '—') + '</td>' +
        '<td>' + (ch ? ch.Pmax.toFixed(2) : '—') + '</td>' +
        '<td class="' + (ch ? 'ok' : 'no') + '">' + (ch ? 'Đạt' : 'Không đạt') + '</td>' +
        (ctx.thickLabel ? '<td class="' + (r.thick ? 'no' : '') + '">' +
          (r.thick ? 'NO' : 'YES') + '</td>' : '') +
        '</tr>');
    }
    h.push('</tbody></table>');
    h.push('<div class="sh-note">Đơn vị: mm, trừ cột MAWP [MPa]. ' +
      '“Đặt hàng tối thiểu” = tₘ cộng dung sai chế tạo — chiều dày danh nghĩa nhỏ nhất ' +
      'phải mua để sau dung sai vẫn còn đủ tₘ.</div>');

    if (warns && warns.length) {
      h.push('<div class="sh-h">4. CẢNH BÁO VÀ GHI CHÚ</div>');
      h.push('<ol class="sh-w">');
      for (const it of warns) {
        h.push('<li class="' + esc(it.w.lv) + '">' +
          (it.nps && it.nps.length ? '<i>(NPS ' + esc(it.nps.join(', ')) + ')</i> ' : '') +
          esc(it.w.text) +
          (it.w.basis ? ' <span class="bs">[' + esc(it.w.basis) + ']</span>' : '') +
          '</li>');
      }
      h.push('</ol>');
    }

    h.push('<div class="sh-h">' + (warns && warns.length ? 5 : 4) + '. GIỚI HẠN CỦA KẾT QUẢ</div>');
    h.push('<ul class="sh-lim">' + RP.LIMITS.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>');

    return h.join('');
  }

  root.PTW = root.PTW || {};
  /* Chân trang đặt trong lề trang (không dùng position:fixed vì sẽ đè lên dòng
     cuối của bảng khi tờ tính dài hơn một trang). */
  function pageCSS(meta) {
    const q = s => '"' + String(s || '').replace(/["\\]/g, '\\$&').replace(/\s+/g, ' ') + '"';
    const st = "; font: 8pt 'Times New Roman', serif; border-top: 0.5pt solid #000; " +
      'padding-top: 2pt; vertical-align: top; color: #000; width: 33.3%; ';
    return '@media print { @page {' +
      '@bottom-left { content: ' + q(meta.docNo) + st + 'text-align: left; }' +
      '@bottom-center { content: ' + q('Rev ' + (meta.rev || '0') + '  ·  ' + (meta.date || '')) + st +
        'text-align: center; }' +
      '@bottom-right { content: "Trang " counter(page) " / " counter(pages)' + st +
        'text-align: right; } } }';
  }

  root.PTW.sheet = { build, pageCSS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
