(function () {
  // Typing prompt
  var typed = document.getElementById('typed');
  if (typed) {
    var lines = ['defensive / python / own-lab-only', 'monitor / detect / document', 'ten projects / all public / github'];
    var li = 0, ci = lines[0].length, del = false;
    (function tick() {
      var t = lines[li];
      typed.textContent = t.slice(0, ci);
      var d = del ? 28 : 55;
      if (!del && ci === t.length) { del = true; d = 2200; }
      else if (del && ci === 0) { del = false; li = (li + 1) % lines.length; d = 300; }
      else { ci += del ? -1 : 1; }
      setTimeout(tick, d);
    })();
  }

  // Filters
  var bar = document.getElementById('fbar'), cards = document.querySelectorAll('.pcard');
  var count = document.getElementById('count'), empty = document.getElementById('empty');
  if (bar) {
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      bar.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      var f = b.getAttribute('data-f'), shown = 0;
      cards.forEach(function (c) {
        var ok = f === 'all' || c.getAttribute('data-cat') === f;
        c.classList.toggle('hide', !ok);
        if (ok) { shown++; c.classList.add('in'); }
      });
      count.textContent = shown + ' of ' + cards.length + ' shown';
      empty.style.display = shown ? 'none' : 'block';
    });
  }

  // Copy buttons
  document.querySelectorAll('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      function done() { btn.textContent = 'Copied'; btn.classList.add('done'); setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('done'); }, 1500); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (err) {}
        document.body.removeChild(ta);
      }
    });
  });

  // Scroll reveal
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.1 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }
})();
