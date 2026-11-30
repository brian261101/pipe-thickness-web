/* Dựng tờ tính toán dưới dạng Excel (.xlsx).

   Khác bản PDF ở chỗ: khung tên chừa sẵn hai ô trống có viền ở hai đầu để
   người dùng tự chèn logo công ty trong Excel (Insert > Pictures), thay vì
   in sẵn tên công ty.
*/
(function (root) {
  'use strict';
  const X = root.PTW.xlsx;
  const S = X.S;
  const RP = root.PTW.report;

  const NC = 13;            // số cột dùng: A..M

  function build(meta, ctx, rows, warns) {
    const sh = new X.Sheet();

    [[1, 11], [2, 7], [3, 9.5], [4, 9.5], [5, 8], [6, 10], [7, 11.5],
     [8, 10], [9, 11], [10, 9.5], [11, 10], [12, 11], [13, 12]]
      .forEach(([c, w]) => sh.width(c, w));

    let r = 1;

    /* ---------- khung tên: hai ô trống hai đầu để chèn logo ---------- */
    sh.merge(1, 1, 3, 2);
    sh.merge(1, 3, 3, 11);
    sh.merge(1, 12, 3, 13);
    for (let rr = 1; rr <= 3; rr++) {
      for (let cc = 1; cc <= NC; cc++) sh.text(rr, cc, '', S.SUB);
      sh.height(rr, 20);
    }
    sh.text(1, 1, '', S.SUB);                       // ô chèn logo (trái)
    sh.text(1, 3, (meta.project || '') +
      (meta.project ? '\n' : '') + 'TÍNH TOÁN CHIỀU DÀY THÀNH ỐNG', S.TITLE);
    sh.text(1, 12, '', S.SUB);                      // ô chèn logo (phải)
    r = 5;

    /* ---------- dòng thông tin hồ sơ ---------- */
    const metaRow = (row, pairs) => {
      let c = 1;
      for (const [k, v] of pairs) {
        sh.text(row, c, k, S.LABEL);
        sh.merge(row, c + 1, row, c + 2);
        sh.text(row, c + 1, v, S.CELL);
        sh.text(row, c + 2, '', S.CELL);
        c += 3;
      }
      sh.height(row, 17);
    };
    metaRow(r, [['Hạng mục', meta.item || ''],
                ['Số tài liệu', meta.docNo || ''],
                ['Rev', meta.rev || '0'],
                ['Ngày', meta.date || '']]);
    metaRow(r + 1, [['Người lập', meta.by || ''],
                    ['Kiểm tra', meta.checked || ''],
                    ['Phê duyệt', meta.approved || ''],
                    ['Vật liệu', ctx.matName || '']]);
    r += 3;

    /* ---------- 1. cơ sở tính toán ---------- */
    sh.text(r, 1, '1. CƠ SỞ TÍNH TOÁN', S.SECTION);
    r++;
    const kv = (k, v) => {
      sh.text(r, 1, k, S.BOLD);
      sh.merge(r, 3, r, NC);
      sh.text(r, 3, v, S.NORMAL);
      r++;
    };
    kv('Bộ tiêu chuẩn', ctx.codeName);
    kv('Vật liệu', ctx.matName + ', ' + ctx.jointLabel);
    if (meta.cls) kv('Cấp áp suất', meta.cls);
    kv('Phương trình', ctx.eq);
    kv('Tham chiếu', ctx.ref);
    r++;

    /* ---------- 2. thông số đầu vào ---------- */
    sh.text(r, 1, '2. THÔNG SỐ VÀ HỆ SỐ', S.SECTION);
    r++;
    for (const [sym, desc, val, n, unit] of RP.params(ctx)) {
      sh.text(r, 1, sym, S.BOLD);
      sh.merge(r, 2, r, 8);
      sh.text(r, 2, desc, val === null ? S.SMALL : S.NORMAL);
      if (val !== null) {
        sh.num(r, 9, val, [S.N1, S.N1, S.N2, S.N3][n]);
        sh.text(r, 10, unit, S.NORMAL);
      }
      r++;
    }
    r++;
    sh.text(r, 1, 'Thay số — NPS ' + ctx.exNps, S.BOLD);
    r++;
    for (const l of ctx.explain) {
      sh.merge(r, 1, r, NC);
      sh.text(r, 1, l, S.NORMAL);
      r++;
    }
    r++;

    /* ---------- 3. kết quả ---------- */
    sh.text(r, 1, '3. KẾT QUẢ', S.SECTION);
    r++;
    const h1 = r, h2 = r + 1;
    const head = [
      [1, 'Kích cỡ\n(NPS)'], [2, 'DN'], [3, 'D\n[mm]'], [4, 't\n[mm]'], [5, 'c\n[mm]'],
      [6, 'tₘ = t+c\n[mm]'], [7, 'Đặt hàng\ntối thiểu [mm]'],
      [10, 'T′\n[mm]'], [11, 'MAWP\n[MPa]'], [12, 'Kết quả'],
      [13, ctx.thickLabel ? 'Kiểm tra\n(' + ctx.thickLabel + ')' : '—']
    ];
    for (const [c, t] of head) {
      sh.merge(h1, c, h2, c);
      sh.text(h1, c, t, S.HEADER);
      sh.text(h2, c, '', S.HEADER);
    }
    sh.merge(h1, 8, h1, 9);
    sh.text(h1, 8, 'T_nom đã chọn', S.HEADER);
    sh.text(h1, 9, '', S.HEADER);
    sh.text(h2, 8, 'Chiều dày', S.HEADER);
    sh.text(h2, 9, 'Schedule', S.HEADER);
    sh.height(h1, 26);
    sh.height(h2, 15);
    r = h2 + 1;

    for (const row of rows) {
      if (row.error) {
        sh.text(r, 1, row.nps, S.CELL);
        sh.merge(r, 2, r, NC);
        sh.text(r, 2, 'LỖI: ' + row.error, S.NO);
        r++;
        continue;
      }
      const ch = row.chosen;
      sh.text(r, 1, row.nps, S.CELL);
      sh.num(r, 2, row.DN, S.CELL);
      sh.num(r, 3, row.Do, S.N1);
      sh.num(r, 4, row.t, S.N3);
      sh.num(r, 5, row.c, S.N2);
      sh.num(r, 6, row.tm, S.N2);
      sh.num(r, 7, row.need, S.N2);
      if (ch) {
        sh.num(r, 8, ch.Tnom, S.HILITE);
        sh.text(r, 9, ch.sched, S.HILITE);
        sh.num(r, 10, ch.Tprime, S.N3);
        sh.num(r, 11, ch.Pmax, S.N2);
      } else {
        for (const c of [8, 9, 10, 11]) sh.text(r, c, '—', S.CELL);
      }
      sh.text(r, 12, ch ? 'Đạt' : 'Không đạt', ch ? S.OK : S.NO);
      sh.text(r, 13, ctx.thickLabel ? (row.thick ? 'NO' : 'YES') : '—',
              ctx.thickLabel && row.thick ? S.NO : S.CELL);
      r++;
    }

    sh.merge(r, 1, r, NC);
    sh.text(r, 1, 'Đơn vị: mm, trừ cột MAWP [MPa]. “Đặt hàng tối thiểu” = ' +
      'tₘ cộng dung sai chế tạo — chiều dày danh nghĩa nhỏ nhất phải mua để sau ' +
      'dung sai vẫn còn đủ tₘ.', S.SMALL);
    r += 2;

    /* ---------- 4. cảnh báo ---------- */
    if (warns && warns.length) {
      sh.text(r, 1, '4. CẢNH BÁO VÀ GHI CHÚ', S.SECTION);
      r++;
      const mark = { bad: '[QUAN TRỌNG]', warn: '[LƯU Ý]', info: '[thông tin]' };
      warns.forEach((it, i) => {
        sh.merge(r, 1, r, NC);
        sh.text(r, 1, (i + 1) + '. ' + (mark[it.w.lv] || '') + ' ' +
          (it.nps && it.nps.length ? '(NPS ' + it.nps.join(', ') + ') ' : '') +
          it.w.text + (it.w.basis ? '  [cơ sở: ' + it.w.basis + ']' : ''), S.WRAP);
        sh.height(r, 30);
        r++;
      });
      r++;
    }

    /* ---------- 5. giới hạn ---------- */
    sh.text(r, 1, (warns && warns.length ? 5 : 4) + '. GIỚI HẠN CỦA KẾT QUẢ', S.SECTION);
    r++;
    for (const t of RP.LIMITS) {
      sh.merge(r, 1, r, NC);
      sh.text(r, 1, '• ' + t, S.WRAP);
      sh.height(r, 28);
      r++;
    }

    return X.build(sh, 'Chieu day thanh ong');
  }

  root.PTW.excel = { build };
})(typeof globalThis !== 'undefined' ? globalThis : this);
