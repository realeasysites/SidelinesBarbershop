(function () {
  'use strict';
  var list = document.getElementById('list');
  var empty = document.getElementById('empty');
  var filter = 'all';
  var data = { messages: [], counts: {}, statuses: [] };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function when(iso) {
    var d = new Date(iso.replace(' ', 'T') + 'Z');
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  function api(method, url, body) {
    return fetch(url, {
      method: method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    }).then(function (r) {
      if (r.status === 401) { location.href = '/admin/login'; throw new Error('signed out'); }
      return r.json();
    });
  }

  function render() {
    var total = 0;
    data.statuses.forEach(function (s) {
      var n = data.counts[s] || 0; total += n;
      var el = document.querySelector('[data-c="' + s + '"]'); if (el) el.textContent = n;
    });
    document.querySelector('[data-c="all"]').textContent = total;

    var rows = data.messages.filter(function (m) { return filter === 'all' || m.status === filter; });
    empty.hidden = rows.length > 0;
    list.innerHTML = rows.map(function (m) {
      var opts = data.statuses.map(function (s) {
        return '<option value="' + s + '"' + (s === m.status ? ' selected' : '') + '>' + s.charAt(0).toUpperCase() + s.slice(1) + '</option>';
      }).join('');
      return '<article class="msg st-' + esc(m.status) + '" data-id="' + m.id + '">' +
        '<header><div><b>' + esc(m.name) + '</b><span class="topic">' + esc(m.topic) + '</span></div>' +
        '<time>' + when(m.created_at) + '</time></header>' +
        '<p class="body">' + esc(m.message) + '</p>' +
        '<div class="contact">' +
          (m.phone ? '<a href="tel:' + esc(m.phone) + '">' + esc(m.phone) + '</a><a href="sms:' + esc(m.phone) + '">Text</a>' : '') +
          (m.email ? '<a href="mailto:' + esc(m.email) + '">' + esc(m.email) + '</a>' : '') +
        '</div>' +
        '<footer><label>Status <select data-act="status">' + opts + '</select></label>' +
        '<button class="del" data-act="delete">Delete</button></footer>' +
      '</article>';
    }).join('');
  }

  function load() {
    api('GET', '/api/admin/messages').then(function (j) { data = j; render(); });
  }

  list.addEventListener('change', function (e) {
    if (e.target.getAttribute('data-act') !== 'status') return;
    var id = e.target.closest('.msg').getAttribute('data-id');
    api('PATCH', '/api/admin/messages/' + id, { status: e.target.value }).then(load);
  });
  list.addEventListener('click', function (e) {
    if (e.target.getAttribute('data-act') !== 'delete') return;
    var card = e.target.closest('.msg');
    if (!confirm('Delete this message for good? Use this for spam or test messages.')) return;
    api('DELETE', '/api/admin/messages/' + card.getAttribute('data-id')).then(load);
  });
  document.getElementById('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    filter = b.getAttribute('data-f');
    document.querySelectorAll('#tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
    render();
  });
  document.getElementById('logout').addEventListener('click', function () {
    api('POST', '/api/admin/logout').then(function () { location.href = '/admin/login'; });
  });

  load();
  setInterval(load, 60000);
})();
