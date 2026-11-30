/* Danh sách vật liệu để điền nhanh S.

   Ứng suất S quyết định trực tiếp chiều dày, là bảng tra có bản quyền, đổi theo
   từng lần tái bản và KHÁC NHAU giữa B31.3 (Bảng A-1) và B31.1 (Phụ lục A). Vì
   vậy công cụ không chép sẵn bảng S: S là số BẠN nhập, công cụ nhớ riêng theo
   từng cặp (bộ tiêu chuẩn, vật liệu) trong trình duyệt. Thiếu S thì không tính.

   Hai trị S điền sẵn (A106 Gr.B, TP304) lấy từ một hồ sơ tính toán đã duyệt theo
   B31.3 và chỉ dùng cho B31.3. SMYS quy đổi từ ksi (B31.8 Phụ lục D). */
(function (root) {
  'use strict';

  const SRC_DOC = 'từ hồ sơ tính toán đã duyệt — cần đối chiếu B31.3 Bảng A-1';

  const LIST = [
    { id: 'a106b', name: 'ASTM A106 Gr.B', S: { b31_3: 138 }, SMYS: 241.3 },
    { id: 'a53b', name: 'ASTM A53 Gr.B', SMYS: 241.3 },
    { id: 'a333_6', name: 'ASTM A333 Gr.6', SMYS: 241.3 },
    { id: 'a312_304', name: 'ASTM A312 TP304', S: { b31_3: 138 } },
    { id: 'a312_304l', name: 'ASTM A312 TP304L' },
    { id: 'a312_316', name: 'ASTM A312 TP316' },
    { id: 'a312_316l', name: 'ASTM A312 TP316L' },
    { id: 'api5l_b', name: 'API 5L Gr.B', SMYS: 241.3 },
    { id: 'api5l_x42', name: 'API 5L X42', SMYS: 289.5 },
    { id: 'api5l_x52', name: 'API 5L X52', SMYS: 358.5 },
    { id: 'api5l_x60', name: 'API 5L X60', SMYS: 413.6 },
    { id: 'api5l_x65', name: 'API 5L X65', SMYS: 448.1 },
    { id: 'other', name: 'Vật liệu khác (tự nhập S)' }
  ];

  const byId = id => LIST.find(m => m.id === id);

  /* Trị S điền sẵn cho (bộ tiêu chuẩn, vật liệu); null nếu không có */
  function preset(codeKey, id) {
    const m = byId(id);
    if (!m) return null;
    if (codeKey === 'b31_8') {
      return m.SMYS ? { S: m.SMYS, src: 'SMYS danh định — đối chiếu tiêu chuẩn ống' } : null;
    }
    const v = m.S && m.S[codeKey];
    return v ? { S: v, src: SRC_DOC } : null;
  }

  root.PTW = root.PTW || {};
  root.PTW.materials = { LIST, byId, preset, SRC_DOC };
})(typeof globalThis !== 'undefined' ? globalThis : this);
