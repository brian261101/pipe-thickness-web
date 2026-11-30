/* Danh sách vật liệu ống: ứng suất cho phép S (B31.3), SMYS (B31.8), họ kích
   thước ống và các kiểu mối hàn mà tiêu chuẩn vật liệu cho phép.

   S của B31.3: trị ksi Bảng A-1 (đối chiếu bản 2016), đổi sang MPa, 3 chữ số có
   nghĩa. Mỗi mức S ghi kèm giới hạn "đến … °C": người dùng chọn mức, công cụ
   không nội suy và không có ô nhiệt độ. S của B31.1 khác và không kèm sẵn.
   Mọi trị số phải đối chiếu bản tiêu chuẩn và các Notes mà dự án áp dụng. */
(function (root) {
  'use strict';

  /* Mốc nhiệt độ của Bảng A-1: 100…300, 400, 500, 600, 650…1100 °F */
  const TC = [38, 93, 149, 204, 260, 316, 343, 371, 399, 427, 454, 482, 510, 538, 566, 593];

  const K_A = [16, 16, 16, 16, 16, 15.3, 14.6, 12.5, 10.7, 9.2, 7.9, 5.9, 4, 2.5, 1.6, 1];
  const K_B = [20, 20, 20, 19.9, 19, 17.9, 17.3, 16.7, 13.9, 11.4, 8.7, 5.9, 4, 2.5, 1.6, 1];
  const K_C = [23.3, 23.3, 23.3, 22.8, 21.7, 20.4, 19.8, 18.3, 14.8, 12];
  const K_304 = [20, 20, 20, 18.6, 17.5, 16.6, 16.2, 15.8, 15.5, 15.2];
  const K_304L = [16.7, 16.7, 16.7, 15.8, 14.7, 14, 13.7, 13.5, 13.3, 13];
  const K_316 = [20, 20, 20, 19.3, 18, 17, 16.6, 16.3, 16.1, 15.9];
  const K_316L = [16.7, 16.7, 16.7, 15.7, 14.8, 14, 13.7, 13.5, 13.2, 12.9];
  const K_321 = [20, 20, 20, 20, 19.3, 18.3, 17.9, 17.5, 17.2, 16.9];
  const K_321T = [16.7, 16.7, 16.7, 16.7, 16.1, 15.2, 14.9, 14.6, 14.3, 14.1];
  const K_347 = [20, 20, 20, 20, 20, 19.3, 19, 18.7, 18.5, 18.3];
  const flat = v => [v, v, v, v];

  const SMLS = ['smls'];
  const J53 = ['smls', 'erw', 'fbw', 'incl'];
  const J333 = ['smls', 'erw', 'incl'];
  const J5L = ['smls', 'erw', 'saw5l', 'efw_full', 'fbw', 'incl'];
  const J312 = ['smls', 'efw1', 'efw1n', 'efw2', 'efw_spot', 'efw_full', 'incl'];

  const LIST = [
    { id: 'a53a', name: 'ASTM A53 Gr.A', fam: 'cs', SMYS: 205, ksi: K_A, joints: J53 },
    { id: 'a53b', name: 'ASTM A53 Gr.B', fam: 'cs', SMYS: 240, ksi: K_B, joints: J53 },
    { id: 'a106a', name: 'ASTM A106 Gr.A', fam: 'cs', SMYS: 205, ksi: K_A, joints: SMLS },
    { id: 'a106b', name: 'ASTM A106 Gr.B', fam: 'cs', SMYS: 240, ksi: K_B, joints: SMLS },
    { id: 'a106c', name: 'ASTM A106 Gr.C', fam: 'cs', SMYS: 275, ksi: K_C, joints: SMLS },
    { id: 'a333_6', name: 'ASTM A333 Gr.6', fam: 'cs', SMYS: 240, ksi: K_B, joints: J333 },
    { id: 'api5l_a', name: 'API 5L Gr.A', fam: 'cs', SMYS: 210, SMYS43: 207, ksi: K_A, joints: J5L },
    { id: 'api5l_b', name: 'API 5L Gr.B', fam: 'cs', SMYS: 245, SMYS43: 241, ksi: K_B, joints: J5L },
    { id: 'api5l_x42', name: 'API 5L X42', fam: 'cs', SMYS: 290, SMYS43: 289.5, ksi: flat(20), joints: J5L },
    { id: 'api5l_x46', name: 'API 5L X46', fam: 'cs', SMYS: 320, SMYS43: 317, ksi: flat(21), joints: J5L },
    { id: 'api5l_x52', name: 'API 5L X52', fam: 'cs', SMYS: 360, SMYS43: 358.5, ksi: flat(22), joints: J5L },
    { id: 'api5l_x56', name: 'API 5L X56', fam: 'cs', SMYS: 390, SMYS43: 386, ksi: flat(23.7), joints: J5L },
    { id: 'api5l_x60', name: 'API 5L X60', fam: 'cs', SMYS: 415, SMYS43: 413.6, ksi: flat(25), joints: J5L },
    { id: 'api5l_x65', name: 'API 5L X65', fam: 'cs', SMYS: 450, SMYS43: 448, ksi: flat(25.7), joints: J5L },
    { id: 'api5l_x70', name: 'API 5L X70', fam: 'cs', SMYS: 485, SMYS43: 482.6, ksi: flat(27.3), joints: J5L },
    { id: 'a312_304', name: 'ASTM A312 TP304', fam: 'ss', SMYS: 205, ksi: K_304, joints: J312 },
    { id: 'a312_304l', name: 'ASTM A312 TP304L', fam: 'ss', SMYS: 170, ksi: K_304L, joints: J312 },
    { id: 'a312_304h', name: 'ASTM A312 TP304H', fam: 'ss', SMYS: 205, ksi: K_304, joints: J312 },
    { id: 'a312_316', name: 'ASTM A312 TP316', fam: 'ss', SMYS: 205, ksi: K_316, joints: J312 },
    { id: 'a312_316l', name: 'ASTM A312 TP316L', fam: 'ss', SMYS: 170, ksi: K_316L, joints: J312 },
    { id: 'a312_316h', name: 'ASTM A312 TP316H', fam: 'ss', SMYS: 205, ksi: K_316, joints: J312 },
    { id: 'a312_321', name: 'ASTM A312 TP321 (dày ≤ 9,5 mm)', fam: 'ss', SMYS: 205, ksi: K_321, joints: J312 },
    { id: 'a312_321t', name: 'ASTM A312 TP321 đúc (dày > 9,5 mm)', fam: 'ss', SMYS: 170, ksi: K_321T, joints: SMLS },
    { id: 'a312_347', name: 'ASTM A312 TP347', fam: 'ss', SMYS: 205, ksi: K_347, joints: J312 },
    { id: 'a312_347h', name: 'ASTM A312 TP347H', fam: 'ss', SMYS: 205, ksi: K_347, joints: J312 },
    { id: 'other', name: 'Vật liệu khác — thép carbon / hợp kim (tự nhập S)', fam: 'cs' },
    { id: 'other_ss', name: 'Vật liệu khác — thép không gỉ (tự nhập S)', fam: 'ss' }
  ];

  const byId = id => LIST.find(m => m.id === id);
  const toMPa = ksi => Number((ksi * 6.894757).toPrecision(3));

  /* Các mức S chọn được: gộp các mốc liền nhau có cùng trị số */
  function levels(codeKey, id) {
    const m = byId(id);
    if (!m) return [];
    if (codeKey === 'b31_8') {
      if (!m.SMYS) return [];
      const out = [{ S: m.SMYS, text: m.SMYS + ' MPa — ' + (m.SMYS43 ? 'API 5L bản 44 trở đi' : 'SMYS ASTM'),
                     src: m.SMYS43 ? 'SMYS API 5L bản 44 trở đi' : 'SMYS theo tiêu chuẩn ASTM của ống' }];
      if (m.SMYS43) {
        out.push({ S: m.SMYS43, text: m.SMYS43 + ' MPa — B31.8-2014 Phụ lục D, API 5L bản 43',
                   src: 'SMYS B31.8-2014 Phụ lục D, API 5L bản 43' });
      }
      return out;
    }
    if (codeKey !== 'b31_3' || !m.ksi) return [];
    const out = [];
    m.ksi.forEach((k, i) => {
      const S = toMPa(k);
      const last = out[out.length - 1];
      if (last && last.S === S) last.T = TC[i]; else out.push({ S: S, T: TC[i] });
    });
    return out.map(l => ({ S: l.S, text: l.S + ' MPa — đến ' + l.T + ' °C' + (m.fam === 'cs' && l.T > 427 ? ' (Note 57: graphit hoá)' : ''),
      src: 'B31.3-2016 Bảng A-1, đến ' + l.T + ' °C' }));
  }
  const preset = (codeKey, id) => levels(codeKey, id)[0] || null;

  /* Kiểu mối hàn hợp lệ với vật liệu; undefined = không giới hạn */
  const joints = id => (byId(id) || {}).joints;

  root.PTW = root.PTW || {};
  root.PTW.materials = { LIST, TC, byId, toMPa, levels, preset, joints };
})(typeof globalThis !== 'undefined' ? globalThis : this);
