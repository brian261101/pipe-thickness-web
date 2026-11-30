/* Lớp giao diện. */
(function () {
  'use strict';
  const P = window.PTW;
  const D = P.data, M = P.materials, SEL = P.select, RP = P.report;

  const $ = id => document.getElementById(id);
  const el = (tag, a, kids) => {
    const n = document.createElement(tag);
    for (const k in (a || {})) {
      if (k === 'class') n.className = a[k];
      else if (k === 'text') n.textContent = a[k];
      else if (k === 'html') n.innerHTML = a[k];
      else n.setAttribute(k, a[k]);
    }
    for (const c of (kids || [])) n.appendChild(c);
    return n;
  };
  /* Ô trống hoặc chữ trả về NaN để calc báo lỗi, không lặng lẽ thành 0. */
  const num = v => {
    const s = String(v).trim().replace(',', '.');
    return s === '' ? NaN : Number(s);
  };
  const fill = (sel, pairs, val) => {
    sel.innerHTML = '';
    for (const [v, t] of pairs) sel.appendChild(el('option', { value: v, text: t }));
    if (val !== undefined && pairs.some(p => p[0] === val)) sel.value = val;
  };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const readJSON = (k, d) => {
    try { return JSON.parse(store.get(k)) || d; } catch (e) { return d; }
  };
  let tt = null;
  function toast(m) {
    const t = $('toast'); t.textContent = m; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function dialog(title, body) {
    $('dlg-title').textContent = title;
    $('dlg-body').innerHTML = ''; $('dlg-body').appendChild(body);
    $('dlg').showModal();
  }
  const errDlg = (t, m) => dialog(t, el('div',
    { style: 'white-space:pre-wrap;font-size:13px;color:var(--fg2)', text: m }));

  let lastRows = null, lastCtx = null, lastWarns = null, lastBase = null;

  /* ---------------- tabs ---------------- */
  $('tabs').addEventListener('click', e => {
    const b = e.target.closest('button[data-p]');
    if (!b) return;
    for (const x of $('tabs').children) x.classList.toggle('on', x === b);
    for (const p of document.querySelectorAll('.pane')) p.classList.toggle('on', p.id === b.dataset.p);
  });
  const showTab = id => document.querySelector('#tabs button[data-p=' + id + ']').click();

  /* ---------------- bộ tiêu chuẩn ---------------- */
  const codeInfo = () => D.CODES[$('code').value];

  /* Chưa chọn bộ tiêu chuẩn thì khoá phần sau: mỗi bộ một phương trình. */
  function applyGate() {
    const ok = !!codeInfo();
    for (const id of ['btn-run', 'btn-pdf', 'btn-xlsx', 'btn-report']) $(id).disabled = !ok;
    for (const n of document.querySelectorAll('#p1 .card:not(#card-code), #p2, #p3, #p4')) {
      n.classList.toggle('locked', !ok);
    }
    const hint = $('gate-hint');
    if (!ok && !hint) {
      $('card-code').after(el('div', { class: 'needcode', id: 'gate-hint',
        text: '⟵ Chọn bộ tiêu chuẩn ở Bước 1 để mở các bước còn lại.' }));
    } else if (ok && hint) hint.remove();
  }

  const NOTES = {
    b31_3: 'Y = 0,4 cho thép ngoài vùng dão (gang xám: 0) — Bảng 304.1.1. W = 1,0 cho ống đúc, thép ' +
           'carbon, và mọi ống hàn dưới vùng dão — Bảng 302.3.5.',
    b31_1: 'y = 0,4 cho thép ngoài vùng dão (gang: 0) — Bảng 104.1.2-1. W = 1,0 cho ống đúc, thép ' +
           'carbon, và mọi ống hàn dưới vùng dão — Bảng 102.4.7-1.',
    b31_8: 'F theo Bảng 841.1.6-1; giao cắt, cầu, cụm chế tạo sẵn và trạm có F riêng ở Bảng 841.1.6-2. ' +
           'E theo Bảng 841.1.7-1. T = 1,0 trong điều kiện thường — Bảng 841.1.8-1.'
  };

  /* changed = true khi người dùng vừa đổi bộ tiêu chuẩn (không phải lúc nạp trang) */
  function onCode(changed) {
    const ci = codeInfo();
    applyGate();
    if (!ci) { $('eqbox').textContent = 'Chưa chọn bộ tiêu chuẩn.'; return; }
    $('eqbox').innerHTML = '';
    $('eqbox').appendChild(document.createTextNode(ci.eq));
    $('eqbox').appendChild(el('span', { class: 'ref', text: ci.ref + ' — ' + ci.note }));
    for (const k of ['W', 'Y', 'F', 'Tf']) {
      $('wrap-' + k).style.display = ci.uses.indexOf(k) >= 0 ? '' : 'none';
    }
    for (const k of ['fac', 'cls']) $('wrap-' + k).style.display = $('wrap-F').style.display;
    $('lbl-S').textContent = ci.sLabel;
    $('snote').textContent = {
      b31_3: 'S theo B31.3 Bảng A-1 (trị chưa nhân E): chọn mức có giới hạn nhiệt độ bằng hoặc cao hơn ' +
             'điều kiện làm việc, hoặc nhập tay. Xem thêm Notes của Bảng A-1 cho từng vật liệu.',
      b31_1: 'Phụ lục A đã nhân E. Ống hàn: nhập trị của ống ĐÚC cùng mác rồi chọn kiểu mối hàn, ' +
             'hoặc nhập trị SE của ống hàn và chọn "S đã gồm E" ở Bước 3.',
      b31_8: 'SMYS: giới hạn chảy danh định của ống.'
    }[ci.key] + ' Công cụ nhớ S riêng cho từng vật liệu và bộ tiêu chuẩn.';
    $('fnote').textContent = NOTES[ci.key];

    fillJoint();
    if (changed) {
      if (ci.key === 'b31_8') $('tolsel').value = 'zero';
      else if ($('tolsel').value === 'zero') $('tolsel').value = 'pct125';
    }
    onJoint(); onTol(); loadS();
    if (changed) autoTol();
  }

  /* ---------------- E, W theo kiểu ống ---------------- */
  /* Chỉ hiện kiểu mối hàn mà vật liệu đang chọn có thể có (A106 chỉ có ống đúc…). */
  function fillJoint() {
    const ci = codeInfo();
    if (!ci) return;
    const cur = $('joint').value || 'smls';
    const allow = M.joints($('mat').value);
    const list = D.JOINTS[ci.key].filter(j => !allow || j.id === 'custom' || allow.indexOf(j.id) >= 0);
    fill($('joint'), list.map(j => [j.id, j.label]),
         list.some(j => j.id === cur) ? cur : 'smls');
  }
  const jointInfo = () => {
    const ci = codeInfo();
    return ci && D.JOINTS[ci.key].find(j => j.id === $('joint').value);
  };
  function onJoint() {
    const j = jointInfo();
    if (!j) return;
    if (j.E !== null) $('E').value = j.E.toFixed(2);
    $('E').readOnly = j.E !== null;
    if (!j.welded) $('W').value = '1.0';
    $('W').readOnly = !j.welded;
    $('jnote').textContent = j.spec ? 'Áp dụng cho: ' + j.spec + ' (' + D.E_REF[codeInfo().key] + ').' : '';
  }

  /* ---------------- F theo hạng mục và Location Class ---------------- */
  function onF() {
    const row = D.F_TABLE.find(x => x.id === $('fac').value);
    const k = D.F_CLASSES.indexOf($('cls').value);
    if (row && k >= 0) $('F').value = row.F[k].toFixed(2);
    $('F').readOnly = !!row;
  }

  /* ---------------- dung sai, đầu nối ---------------- */
  const tolInfo = () => D.TOLERANCES.find(t => t.id === $('tolsel').value);
  function onTol() {
    const t = tolInfo();
    if (!t) return;
    if (t.v !== null) $('tol').value = t.v;
    $('tol').readOnly = t.v !== null;
    $('lbl-tol').textContent = 'Dung sai [' + (t.type === 'mm' ? 'mm' : '%') + ']';
    $('lbl-tol').parentElement.style.display = /^api/.test(t.type) ? 'none' : '';
  }
  /* Ống API 5L dùng dung sai Bảng 11 (đúc / hàn); vật liệu khác quay về 12,5 %.
     Không đụng tới dung sai người dùng tự chọn. */
  function autoTol() {
    const ci = codeInfo(), j = jointInfo();
    if (!ci || !j || ci.key === 'b31_8') return;
    const cur = $('tolsel').value;
    if (['pct125', 'api_s', 'api_w'].indexOf(cur) < 0) return;
    $('tolsel').value = /^api5l/.test($('mat').value) ? (j.welded ? 'api_w' : 'api_s') : 'pct125';
    onTol();
  }
  const endInfo = () => D.ENDS.find(e => e.id === $('end').value);
  function onEnd() {
    $('wrap-groove').style.display = $('end').value === 'groove' ? '' : 'none';
  }

  /* ---------------- S theo (bộ tiêu chuẩn, vật liệu) ---------------- */
  let S_STORE = {};
  const sKey = () => codeInfo().key + '|' + $('mat').value;
  function loadS() {
    if (!codeInfo()) return;
    const lv = M.levels(codeInfo().key, $('mat').value);
    const v = S_STORE[sKey()] || lv[0];
    fill($('Spick'), lv.map((l, i) => [String(i), l.text]).concat([['', 'Tự nhập']]));
    $('wrap-Spick').style.display = lv.length ? '' : 'none';
    $('S').value = v ? v.S : '';
    $('Ssrc').value = v ? v.src : '';
    $('Ssrc').placeholder = 'ví dụ: ' + codeInfo().sRef;
    $('Spick').value = v ? String(lv.findIndex(l => l.S === v.S)).replace('-1', '') : '';
  }
  function onSpick() {
    const l = M.levels(codeInfo().key, $('mat').value)[+$('Spick').value];
    if ($('Spick').value === '' || !l) return;
    $('S').value = l.S;
    $('Ssrc').value = l.src;
    keepS();
  }
  function onSinput() {
    $('Spick').value = '';
    const lv = M.levels(codeInfo().key, $('mat').value);
    if (lv.some(l => l.src === $('Ssrc').value)) $('Ssrc').value = '';
    keepS();
  }
  function keepS() {
    if (!codeInfo()) return;
    const S = num($('S').value);
    if (S > 0) S_STORE[sKey()] = { S: S, src: $('Ssrc').value };
    else delete S_STORE[sKey()];
    store.set('ptw.S', JSON.stringify(S_STORE));
  }
  /* Bản trước lưu S theo từng điểm: chuyển sang một trị, lấy trị NHỎ NHẤT. */
  function initS() {
    const saved = readJSON('ptw.S', null);
    if (saved) {
      // trị điền sẵn của bản trước đã thay bằng bảng mới: bỏ để lấy theo bảng
      for (const k of Object.keys(saved)) {
        if (/hồ sơ tính toán đã duyệt|SMYS danh định/.test(saved[k].src || '')) delete saved[k];
      }
      S_STORE = saved;
      return;
    }
    for (const m of readJSON('ptw.lib', [])) {
      const s = (m.S || []).map(x => x[1]).filter(x => x > 0);
      if (!M.byId(m.id) || s.length < 2) continue;
      const v = Math.min.apply(null, s);
      S_STORE['b31_3|' + m.id] = { S: v, src: 'từ thư viện cũ, trị nhỏ nhất — ' + (m.source || '') };
    }
  }

  /* ---------------- gom số liệu ---------------- */
  function readBase() {
    const ci = codeInfo(), t = tolInfo();
    const tol = num($('tol').value);
    const sm = num($('structmin').value);
    return {
      codeKey: ci.key, P: num($('P').value), S: num($('S').value),
      E: num($('E').value), W: num($('W').value), Y: num($('Y').value),
      F: num($('F').value), Tf: num($('Tf').value),
      c: num($('c').value), endId: $('end').value,
      groove: $('end').value === 'groove' ? num($('groove').value) : 0,
      tolType: t.type, tol: /^api/.test(t.type) ? 0 : (t.type === 'mm' ? tol : tol / 100),
      structMin: sm > 0 ? sm : 0, minSched: $('minsch').value,
      fam: $('sfam').value || (M.byId($('mat').value) || {}).fam || 'cs'
    };
  }
  function checkBase(b) {
    if (!(b.c >= 0)) throw new Error('Dư ăn mòn không được âm hoặc để trống.');
    if (!(b.groove >= 0)) throw new Error('Chiều sâu rãnh không được âm hoặc để trống.');
  }

  function refreshLive() {
    const box = $('live');
    if (!codeInfo()) { box.textContent = ''; return; }
    try {
      const b = readBase();
      checkBase(b);
      box.textContent = SEL.explain(b, $('npsLive').value).join('\n');
      box.classList.remove('err');
    } catch (exc) {
      box.textContent = exc.message;
      box.classList.add('err');
    }
  }

  /* Số liệu vừa đổi: kết quả cũ không còn đúng nên không cho xuất nữa. */
  function changed() {
    saveInputs();
    refreshLive();
    if (!lastRows) return;
    lastRows = null;
    $('verdict').className = 'verdict';
    $('verdict').textContent = 'Số liệu đã đổi — bấm TÍNH lại.';
    for (const id of ['verdict-sub', 'kpi', 'warns']) $(id).innerHTML = '';
    for (const id of ['res', 'parts', 'sens']) $(id).tBodies[0].innerHTML = '';
    $('report').textContent = 'Số liệu đã đổi — bấm TÍNH lại.';
  }

  /* ---------------- tính ---------------- */
  function npsRange() {
    const list = D.NPS_LIST;
    const a = list.indexOf($('npsFrom').value), b = list.indexOf($('npsTo').value);
    if (a < 0 || b < 0) return list;
    return a <= b ? list.slice(a, b + 1) : list.slice(b, a + 1);
  }

  function run() {
    const ci = codeInfo();
    if (!ci) return;
    const base = readBase();
    const range = npsRange();
    const exNps = range.indexOf($('npsLive').value) >= 0 ? $('npsLive').value : range[range.length - 1];
    let rows, steps;
    try {
      checkBase(base);
      steps = SEL.explain(base, exNps);         // số liệu sai thì báo lỗi ngay tại đây
      rows = SEL.runRange(base, range, $('schedmode').value || null);
    } catch (exc) { errDlg('Số liệu chưa hợp lệ', exc.message); return; }

    const j = jointInfo();
    const ctx = Object.assign({}, base, {
      codeName: $('code').value, eq: ci.eq, ref: ci.ref, sLabel: ci.sLabel,
      Ssource: $('Ssrc').value.trim() || 'CHƯA GHI NGUỒN',
      matName: M.byId($('mat').value).name,
      jointLabel: j.label.replace(/ — E = .*/, ''), eRef: D.E_REF[ci.key], welded: j.welded,
      FLabel: $('fac').value === 'custom' ? 'tự nhập'
        : $('fac').selectedOptions[0].textContent + ', ' + $('cls').value,
      famLabel: D.FAMILIES[base.fam], endLabel: endInfo().label.replace(/ — .*/, ''),
      thickLabel: { b31_3: 't < D/6', b31_1: 'D/tₘ ≥ 6', b31_8: '' }[ci.key],
      exNps: exNps, explain: steps
    });

    const warns = SEL.collectWarnings(rows);
    lastRows = rows; lastCtx = ctx; lastWarns = warns; lastBase = base;
    fill($('npsSens'), range.map(x => [x, x]), exNps);
    showResult(ctx, rows, warns);
    showInfluence();
    showTab('p2');
    saveInputs();
  }

  function showResult(ctx, rows, warns) {
    const okRows = rows.filter(r => r.chosen);
    const allOk = okRows.length === rows.length;
    const v = $('verdict');
    v.className = 'verdict ' + (allOk ? 'ok' : 'no');
    v.textContent = allOk
      ? ('ĐẠT — chọn được ống cho cả ' + rows.length + ' kích cỡ')
      : ('CÓ ' + (rows.length - okRows.length) + '/' + rows.length + ' KÍCH CỠ KHÔNG CHỌN ĐƯỢC ỐNG');

    $('verdict-sub').textContent = ctx.codeName + ' · ' + ctx.matName + ' · P = ' + ctx.P +
      ' MPa · S = ' + ctx.S + ' MPa · E = ' + ctx.E +
      (ctx.codeKey === 'b31_8' ? ' · F = ' + ctx.F + ' · T = ' + ctx.Tf
                               : ' · W = ' + ctx.W + ' · Y = ' + ctx.Y) +
      ' · dư ăn mòn ' + ctx.c + ' mm · dung sai ' + RP.tolText(ctx);

    const k = $('kpi'); k.innerHTML = '';
    const add = (n, kk) => k.appendChild(el('div', {}, [
      el('div', { class: 'n', text: n }), el('div', { class: 'k', text: kk })]));
    const good = rows.filter(r => !r.error);
    add(good.length ? Math.max.apply(null, good.map(r => r.t)).toFixed(3) : '—', 't lớn nhất trong dải [mm]');
    add(good.length ? Math.max.apply(null, good.map(r => r.c)).toFixed(2) : '—', 'c lớn nhất [mm]');
    add(okRows.length ? Math.min.apply(null, okRows.map(r => r.chosen.margin)).toFixed(2) : '—', 'dư mỏng nhất [mm]');
    add(okRows.length ? Math.min.apply(null, okRows.map(r => r.chosen.Pmax)).toFixed(1) : '—', 'MAWP thấp nhất [MPa]');

    $('th-thick').textContent = ctx.thickLabel || '—';
    const tb = $('res').tBodies[0];
    tb.innerHTML = '';
    for (const r of rows) {
      if (r.error) {
        tb.appendChild(el('tr', { class: 'bad' }, [el('td', { text: r.nps }),
          el('td', { colspan: '13', text: 'LỖI: ' + r.error })]));
        continue;
      }
      const ch = r.chosen;
      const cells = [r.nps, r.DN, r.Do.toFixed(1), r.t.toFixed(3), r.c.toFixed(2),
        r.tm.toFixed(2), r.need.toFixed(2), ch ? ch.sched : '—', ch ? ch.Tnom.toFixed(2) : '—',
        ch ? ch.Tprime.toFixed(3) : '—', ch ? ch.margin.toFixed(2) : '—',
        ch ? ch.Pmax.toFixed(2) : '—'].map(x => el('td', { text: x }));
      cells.push(el('td', { class: ch ? 'pass' : 'fail', text: ch ? 'ĐẠT' : 'KHÔNG ĐẠT' }));
      cells.push(ctx.thickLabel
        ? el('td', { class: r.thick ? 'fail' : 'pass', text: r.thick ? 'KHÔNG' : 'CÓ' })
        : el('td', { text: '—' }));
      tb.appendChild(el('tr', { class: ch ? 'picked' : 'bad' }, cells));
    }

    const wb = $('warns'); wb.innerHTML = '';
    if (!warns.length) wb.appendChild(el('p', { class: 'note', text: 'Không có cảnh báo nào.' }));
    const cls = { bad: 'lv-hi', warn: 'lv-mid', info: 'lv-info' };
    const advBox = el('div', { class: 'adv' });
    for (const it of warns) {
      advBox.appendChild(el('div', { class: 'item ' + (cls[it.w.lv] || '') }, [
        el('div', { class: 't', text: '● ' + (it.nps.length
          ? '(NPS ' + it.nps.join(', ') + ') ' : '') + it.w.text }),
        el('div', { class: 'b', text: it.w.basis ? 'Cơ sở: ' + it.w.basis : '' })
      ]));
    }
    wb.appendChild(advBox);
    $('report').textContent = RP.build(ctx, rows, warns);
  }

  /* ---------------- thông số ảnh hưởng ---------------- */
  function showInfluence() {
    if (!lastRows) return;
    const tb = $('parts').tBodies[0];
    tb.innerHTML = '';
    for (const r of lastRows) {
      if (r.error) continue;
      tb.appendChild(el('tr', {}, [r.nps, r.t.toFixed(3), r.cCorr.toFixed(2),
        r.cMech.toFixed(3), r.tolAdd.toFixed(3), r.need.toFixed(2), r.gov]
        .map(x => el('td', { text: x }))));
    }
    const sb = $('sens').tBodies[0];
    sb.innerHTML = '';
    let s;
    try { s = SEL.sensitivity(lastBase, $('npsSens').value); }
    catch (e) {
      sb.appendChild(el('tr', { class: 'bad' }, [el('td', { colspan: '6', text: e.message })]));
      return;
    }
    const items = s.items.slice().sort((a, b) => b.dOrder - a.dOrder);
    const max = Math.max.apply(null, items.map(i => i.dOrder).concat([1e-12]));
    for (const i of items) {
      const unit = { P: ' MPa', S: ' MPa', D: ' mm', cCorr: ' mm', cMech: ' mm' }[i.key] || '';
      const val = i.key === 'tol' ? RP.tolText(lastBase) : (+i.value.toFixed(3)) + unit;
      const moved = i.dOrder > 1e-9;
      const tr = el('tr', {}, [
        el('td', { text: i.sym + ' — ' + i.name }), el('td', { text: val }),
        el('td', { text: i.value ? (i.sign > 0 ? '+10 %' : '−10 %') : '—' }),
        el('td', { text: moved ? i.dOrder.toFixed(4) : '0' }),
        el('td', { text: moved ? i.pct.toFixed(2) : '0' })
      ]);
      const td = el('td');
      if (moved) td.appendChild(el('div', { class: 'bar', style: 'width:' + (100 * i.dOrder / max).toFixed(1) + '%' }));
      tr.appendChild(td);
      sb.appendChild(tr);
    }
  }

  /* ---------------- tự kiểm chứng ---------------- */
  function runVerify() {
    const rows = P.verify.runVerification();
    const tbl = el('table', { class: 'rtbl' });
    tbl.innerHTML = '<thead><tr><th>Phép kiểm tra</th><th>Công cụ</th>' +
      '<th>Đúng ra</th><th>KQ</th></tr></thead>';
    const tb = el('tbody');
    let bad = 0;
    for (const r of rows) {
      if (!r.ok) bad++;
      tb.appendChild(el('tr', { class: r.ok ? '' : 'bad' }, [
        el('td', { text: r.name }),
        el('td', { text: Number(r.got).toPrecision(6) }),
        el('td', { text: Number(r.want).toPrecision(6) }),
        el('td', { html: r.ok ? '<span class="badge ok">đạt</span>'
                              : '<span class="badge no">SAI</span>' })
      ]));
    }
    tbl.appendChild(tb);
    dialog('Tự kiểm chứng — ' + (bad ? bad + ' phép SAI' : 'tất cả ' + rows.length + ' phép đều đạt'), tbl);
  }

  /* ---------------- xuất ---------------- */
  const META_IDS = ['m-project', 'm-item', 'm-class', 'm-docno',
                    'm-rev', 'm-date', 'm-by', 'm-checked', 'm-approved'];
  function meta() {
    return {
      project: $('m-project').value, item: $('m-item').value, cls: $('m-class').value,
      docNo: $('m-docno').value, rev: $('m-rev').value,
      date: $('m-date').value || new Date().toLocaleDateString('vi-VN'),
      by: $('m-by').value, checked: $('m-checked').value,
      approved: $('m-approved').value
    };
  }
  function dl(name, data, type) {
    const a = el('a', { href: URL.createObjectURL(new Blob([data], { type: type })), download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Đã tải ' + name);
  }
  const ready = () => { if (!lastRows) toast('Bấm TÍNH trước đã.'); return !!lastRows; };

  function exportExcel() {
    if (!ready()) return;
    let bytes;
    try { bytes = P.excel.build(meta(), lastCtx, lastRows, lastWarns); }
    catch (exc) { errDlg('Không tạo được file Excel', exc.message); return; }
    dl((meta().docNo || 'tinh_toan_chieu_day_ong').replace(/[\\/:*?"<>|]/g, '-') + '.xlsx', bytes,
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  }
  function exportPDF() {
    if (!ready()) return;
    const m = meta();
    $('sheet').innerHTML = P.sheet.build(m, lastCtx, lastRows, lastWarns);
    $('print-page').textContent = P.sheet.pageCSS(m);
    // tên file PDF mặc định lấy theo tiêu đề trang
    const title = document.title;
    document.title = (m.docNo || 'tinh_toan_chieu_day_ong') + (m.rev ? '_Rev' + m.rev : '');
    window.addEventListener('afterprint', () => { document.title = title; }, { once: true });
    // để trình duyệt kịp dựng lại bố cục trước khi mở hộp thoại in
    setTimeout(() => window.print(), 60);
  }

  /* ---------------- lưu ô nhập ---------------- */
  const CALC_IDS = ['code', 'P', 'mat', 'Spick', 'S', 'Ssrc', 'joint', 'E', 'W', 'Y', 'fac', 'cls', 'F', 'Tf',
                    'c', 'end', 'groove', 'tolsel', 'tol', 'structmin', 'npsFrom', 'npsTo', 'sfam',
                    'schedmode', 'minsch'];
  const SAVE_IDS = CALC_IDS.filter(x => ['S', 'Ssrc', 'Spick'].indexOf(x) < 0).concat(['npsLive'], META_IDS);
  function saveInputs() {
    const o = {};
    for (const id of SAVE_IDS) o[id] = $(id).value;
    store.set('ptw.in2', JSON.stringify(o));
  }
  const setIf = (id, v) => {
    if (v === undefined) return;
    const n = $(id);
    if (n.tagName === 'SELECT' && !Array.from(n.options).some(o => o.value === v)) return;
    n.value = v;
  };
  function loadInputs() {
    let o = readJSON('ptw.in2', null);
    if (!o) {                          // bản trước: chỉ giữ các ô còn nguyên nghĩa
      const old = readJSON('ptw.in', {});
      o = {};
      for (const id of ['code', 'P', 'mat', 'c', 'structmin', 'npsFrom', 'npsTo', 'schedmode']
        .concat(META_IDS)) o[id] = old[id];
    }
    setIf('code', o.code);
    setIf('mat', o.mat);
    fillJoint();
    // bản trước lưu F bằng nhãn 'Class 2 — F = 0,60': đổi sang hạng mục + Location Class
    const oldF = /^(Class [^—]+?) — F/.exec(o.F || '');
    if (oldF) o.cls = oldF[1];
    else if (/^Trạm đo/.test(o.F || '')) { o.fac = 'f12'; o.cls = 'Class 2'; }
    else if (/^Trạm nén/.test(o.F || '')) { o.fac = 'f13'; o.cls = 'Class 2'; }
    for (const id of SAVE_IDS) if (id !== 'code') setIf(id, o[id]);
  }

  /* ---------------- khởi tạo ---------------- */
  function init() {
    fill($('code'), [['', '— Chọn bộ tiêu chuẩn thiết kế —']]
      .concat(Object.keys(D.CODES).map(k => [k, k])));
    fill($('mat'), M.LIST.map(m => [m.id, m.name]), 'a312_304');
    fill($('fac'), D.F_TABLE.map(x => [x.id, x.label]).concat([['custom', 'Tự nhập F']]));
    fill($('cls'), D.F_CLASSES.map(x => [x, x]), 'Class 1, Division 2');
    fill($('sfam'), [['', 'Theo vật liệu']].concat(Object.keys(D.FAMILIES).map(k => [k, D.FAMILIES[k]])));
    fill($('minsch'), [['', 'Không giới hạn']].concat(['STD', 'XS', '40', '80', '10S', '40S', '80S'].map(s => [s, s])));
    fill($('end'), D.ENDS.map(e => [e.id, e.label]));
    fill($('tolsel'), D.TOLERANCES.map(t => [t.id, t.label]));
    const nps = D.NPS_LIST.map(x => [x, x]);
    fill($('npsFrom'), nps, '1/2');
    fill($('npsTo'), nps, '10');
    fill($('npsLive'), nps, '4');
    fill($('npsSens'), nps, '4');
    fill($('schedmode'), [['', 'Tự chọn nhẹ nhất còn đạt']]
      .concat(D.SCHED_ORDER.map(s => [s, 'Ép dùng ' + s])));

    initS();
    loadInputs();
    if (!$('m-date').value) $('m-date').value = new Date().toLocaleDateString('vi-VN');

    $('code').addEventListener('change', () => onCode(true));
    $('mat').addEventListener('change', () => { fillJoint(); onJoint(); autoTol(); loadS(); });
    $('Spick').addEventListener('change', onSpick);
    for (const id of ['fac', 'cls']) $(id).addEventListener('change', onF);
    $('joint').addEventListener('change', () => { onJoint(); autoTol(); });
    $('tolsel').addEventListener('change', onTol);
    $('end').addEventListener('change', onEnd);
    $('S').addEventListener('input', onSinput);
    $('Ssrc').addEventListener('input', keepS);
    for (const id of CALC_IDS) {
      $(id).addEventListener($(id).tagName === 'SELECT' ? 'change' : 'input', changed);
    }
    for (const id of META_IDS) $(id).addEventListener('change', saveInputs);
    $('npsLive').addEventListener('change', () => { saveInputs(); refreshLive(); });
    $('npsSens').addEventListener('change', showInfluence);
    $('btn-run').onclick = run;
    $('btn-verify').onclick = runVerify;
    $('btn-pdf').onclick = exportPDF;
    $('btn-xlsx').onclick = exportExcel;
    $('btn-report').onclick = () => {
      if (ready()) dl('tinh_toan_chieu_day_ong.txt', $('report').textContent, 'text/plain;charset=utf-8');
    };

    onCode(false);
    onF();
    onTol();
    onEnd();
    refreshLive();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
