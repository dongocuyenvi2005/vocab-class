'use strict';
window.BWWritingRemove = (() => {
  const esc = BWClass.esc;
  function button(item) {
    return '<button type="button" class="w-remove" data-remove-writing="' + esc(item.id) +
      '" aria-label="Xóa đề ' + esc(item.title) + '">Xóa đề</button>';
  }

  function choose(item, current, linked, shared, submitted) {
    const dialog = document.createElement('dialog');
    dialog.className = 'w-remove-dialog';
    dialog.setAttribute('aria-labelledby', 'w-remove-title');
    dialog.setAttribute('aria-describedby', 'w-remove-info');
    const canDelete = !shared && !submitted;
    const lines = [];
    if (linked) {
      lines.push('Gỡ đề khỏi lớp ' + current.name + ' và giữ lại trong thư viện. Có thể giao lại qua “Giao đề có sẵn”.');
    }
    if (shared) lines.push('Lớp khác đang dùng đề này. Không thể xóa vĩnh viễn.');
    if (submitted) lines.push('Đề đã có bài nộp nên được giữ lại cùng điểm và nhận xét. Học sinh đã nộp vẫn xem được bài.');
    if (canDelete) lines.push('Xóa vĩnh viễn sẽ xóa đề và ảnh đính kèm khỏi thư viện. Không thể khôi phục.');
    dialog.innerHTML = '<form method="dialog">' +
      '<h2 id="w-remove-title">Xóa đề Writing?</h2><div id="w-remove-info"><strong>' + esc(item.title) + '</strong>' +
      lines.map(line => '<p>' + esc(line) + '</p>').join('') + '</div>' +
      '<div class="w-actions"><button value="cancel" autofocus>' + (linked || canDelete ? 'Hủy' : 'Đóng') + '</button>' +
      (linked ? '<button value="unlink" class="primary">Gỡ khỏi lớp</button>' : '') +
      (canDelete ? '<button value="delete" class="w-remove-confirm">Xóa vĩnh viễn</button>' : '') +
      '</div></form>';
    document.body.append(dialog);
    return new Promise(resolve => {
      dialog.addEventListener('close', () => {
        dialog.remove();
        resolve(dialog.returnValue);
      }, {once: true});
      dialog.showModal();
    });
  }

  async function remove(db, item, current, expectedLinked) {
    const [links, work] = await Promise.all([
      db.from('bw_class_writing').select('class_id').eq('assignment_id', item.id),
      db.from('bw_writing_submissions').select('id', {count: 'exact', head: true}).eq('assignment_id', item.id)
    ]);
    if (links.error || work.error) throw links.error || work.error;
    const linked = links.data.some(row => row.class_id === current.id);
    const shared = links.data.some(row => row.class_id !== current.id);
    if (linked !== expectedLinked || work.count == null) throw Error('Danh sách đề đã thay đổi. Hãy tải lại trang.');
    const action = await choose(item, current, linked, shared, work.count > 0);
    if (action === 'unlink' && linked) {
      const result = await db.from('bw_class_writing').delete().eq('class_id', current.id)
        .eq('assignment_id', item.id).select('assignment_id').single();
      if (result.error) throw result.error;
      return 'Đã gỡ “' + item.title + '” khỏi lớp ' + current.name + '. Có thể giao lại trong “Giao đề có sẵn”.';
    }
    if (action === 'delete' && !shared && work.count === 0) {
      const result = await db.rpc('bw_delete_writing_assignment', {
        p_assignment: item.id, p_class: linked ? current.id : null
      });
      if (result.error) throw result.error;
      if (result.data !== item.id) throw Error('Chưa xác nhận được kết quả xóa đề. Hãy tải lại trang.');
      return 'Đã xóa vĩnh viễn “' + item.title + '” khỏi thư viện Writing.';
    }
  }

  function bind(root, db, items, current, run, reload, note) {
    root.querySelectorAll('[data-remove-writing]').forEach(control => {
      control.onclick = () => run(async () => {
        const item = items.find(a => a.id === control.dataset.removeWriting);
        const box = control.closest('.t-writing-row')?.querySelector('input');
        if (!item || box?.disabled) return;
        control.disabled = true;
        if (box) box.disabled = true;
        try {
          const message = await remove(db, item, current, box ? box.checked : true);
          if (!message) return;
          try {
            await reload();
            note(message);
          } catch {
            note(message + ' Hãy tải lại trang để cập nhật danh sách.', true);
          }
        } finally {
          control.disabled = false;
          if (box) box.disabled = false;
        }
      });
    });
  }

  return {button, bind};
})();
