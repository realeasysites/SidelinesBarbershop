// Sidelines Barbershop — front-end behavior.
(function () {
  'use strict';

  // ---- Mobile menu
  var burger = document.querySelector('.burger');
  var mnav = document.getElementById('mnav');
  if (burger && mnav) {
    burger.addEventListener('click', function () {
      var open = mnav.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });
    mnav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { mnav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
    });
  }

  // ---- Live open/closed (shop time = America/New_York). Tue–Sat 8:00–18:00.
  var OPEN = 8 * 60, CLOSE = 18 * 60;
  var OPEN_DAYS = [2, 3, 4, 5, 6];
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function shopNow() {
    var parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false,
    }).formatToParts(new Date());
    var get = function (t) { return (parts.find(function (p) { return p.type === t; }) || {}).value; };
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    var h = Number(get('hour')) % 24, m = Number(get('minute'));
    return { day: wd, mins: h * 60 + m, h: h, m: m };
  }

  function nextOpenDay(day) {
    for (var i = 1; i <= 7; i++) {
      var d = (day + i) % 7;
      if (OPEN_DAYS.indexOf(d) !== -1) return i === 1 ? 'tomorrow' : DAY_NAMES[d];
    }
    return '';
  }

  function fmtClock(h, m) {
    var ap = h >= 12 ? 'PM' : 'AM';
    var hh = h % 12 || 12;
    return hh + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  }

  function updateStatus() {
    var n = shopNow();
    var openDay = OPEN_DAYS.indexOf(n.day) !== -1;
    var isOpen = openDay && n.mins >= OPEN && n.mins < CLOSE;
    var main, sub;
    if (isOpen) {
      main = 'OPEN';
      var left = CLOSE - n.mins;
      sub = left <= 60 ? 'Closing soon · last call 6 PM' : 'Walk in · open till 6 PM';
    } else {
      main = 'CLOSED';
      sub = (openDay && n.mins < OPEN) ? 'Opens today at 8 AM' : 'Back ' + nextOpenDay(n.day) + ' at 8 AM';
    }
    var s = document.querySelector('[data-status]');
    var ss = document.querySelector('[data-status-sub]');
    var pill = document.querySelector('[data-live-pill]');
    var clock = document.querySelector('[data-clock]');
    var line = document.querySelector('[data-live-line]');
    if (s) { s.textContent = main; s.classList.toggle('closed', !isOpen); }
    if (ss) ss.textContent = sub;
    if (pill) { pill.textContent = isOpen ? '● OPEN NOW' : '● CLOSED'; pill.classList.toggle('off', !isOpen); }
    if (clock) clock.textContent = fmtClock(n.h, n.m);
    if (line) {
      line.textContent = isOpen ? 'Open right now · walk-ins welcome till 6 PM' : 'Closed right now · ' + sub.toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); });
      line.classList.toggle('closed', !isOpen);
    }
    document.querySelectorAll('[data-games] li').forEach(function (li) {
      li.classList.toggle('today', Number(li.getAttribute('data-day')) === n.day);
    });
  }
  updateStatus();
  setInterval(updateStatus, 30000);

  // ---- Year
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();

  // ---- Pre-fill topic from Pro Shop buttons
  document.querySelectorAll('[data-topic]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = document.querySelector('#msg-form select[name=topic]');
      if (sel) sel.value = a.getAttribute('data-topic');
    });
  });

  // ---- Message form
  var form = document.getElementById('msg-form');
  if (form) {
    var out = form.querySelector('.form-msg');
    var btn = form.querySelector('button[type=submit]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = Object.fromEntries(new FormData(form).entries());
      out.className = 'form-msg';
      if (!data.name.trim()) { out.textContent = 'Add your name.'; out.classList.add('err'); return; }
      if (!data.phone.trim() && !data.email.trim()) { out.textContent = 'Add a phone or email so Josh can get back to you.'; out.classList.add('err'); return; }
      if (!data.message.trim()) { out.textContent = 'Add a short message.'; out.classList.add('err'); return; }
      btn.disabled = true; btn.textContent = 'Sending…';
      fetch('/api/messages', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
      }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error(res.j.error || 'Something went wrong.');
          form.reset();
          out.textContent = 'Got it! Josh will get back to you soon.';
          out.classList.add('ok');
        })
        .catch(function (err) {
          out.textContent = err.message + ' You can also call (207) 571-4055.';
          out.classList.add('err');
        })
        .finally(function () { btn.disabled = false; btn.textContent = 'Send it'; });
    });
  }

  // ---- Reveal on scroll
  if ('IntersectionObserver' in window) {
    var els = document.querySelectorAll('.sec-head, .play, .hp, .tcard, .coach-copy, .lr, .ps, .games, .sch-map, .season-copy, .fb-frame, .form');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -60px 0px' });
    els.forEach(function (el) { el.classList.add('rv'); io.observe(el); });
  }
})();
